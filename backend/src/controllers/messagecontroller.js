import User from "../models/user.js";
import Message from "../models/message.js";
import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

// Returns only the logged-in user's contacts
export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;
        const currentUser = await User.findById(loggedInUserId).populate("contacts", "-password");
        if (!currentUser) return res.status(404).json({ message: "User not found" });
        res.status(200).json(currentUser.contacts);
    } catch (error) {
        console.log("Error in getUsersForSidebar controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Search for a user by email (case-insensitive) and return whether they are already a contact
export const searchUserByEmail = async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const loggedInUser = await User.findById(req.user._id);
        if (!loggedInUser) return res.status(404).json({ message: "User not found" });

        // Escape special regex characters in user input to prevent ReDoS
        const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const foundUser = await User.findOne({ email: { $regex: new RegExp(`^${escapedEmail}$`, "i") } }).select("-password");

        if (!foundUser) return res.status(404).json({ message: "User not found" });
        if (foundUser._id.equals(req.user._id))
            return res.status(400).json({ message: "You cannot search yourself" });

        const isContact = loggedInUser.contacts.some((id) => id.equals(foundUser._id));
        res.status(200).json({ ...foundUser.toObject(), isContact });
    } catch (error) {
        console.log("Error in searchUserByEmail controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Add a user to the logged-in user's contact list
export const addContact = async (req, res) => {
    try {
        const { userId } = req.params;
        const loggedInUser = await User.findById(req.user._id);
        if (!loggedInUser) return res.status(404).json({ message: "User not found" });

        const alreadyContact = loggedInUser.contacts.some((id) => id.equals(userId));
        if (alreadyContact)
            return res.status(400).json({ message: "Already in contact list" });

        loggedInUser.contacts.push(userId);
        await loggedInUser.save();
        res.status(200).json({ message: "Contact added successfully" });
    } catch (error) {
        console.log("Error in addContact controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Get all pending message requests for the logged-in user
export const getMessageRequests = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id).populate("messageRequests", "-password");
        if (!currentUser) return res.status(404).json({ message: "User not found" });
        res.status(200).json(currentUser.messageRequests);
    } catch (error) {
        console.log("Error in getMessageRequests controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Accept a message request → move sender from messageRequests to contacts
export const acceptRequest = async (req, res) => {
    try {
        const { userId } = req.params;
        const loggedInUser = await User.findById(req.user._id);
        if (!loggedInUser) return res.status(404).json({ message: "User not found" });

        const isRequest = loggedInUser.messageRequests.some((id) => id.equals(userId));
        if (!isRequest) return res.status(400).json({ message: "No request from this user" });

        // Remove from requests, add to contacts
        loggedInUser.messageRequests = loggedInUser.messageRequests.filter((id) => !id.equals(userId));
        const alreadyContact = loggedInUser.contacts.some((id) => id.equals(userId));
        if (!alreadyContact) loggedInUser.contacts.push(userId);

        await loggedInUser.save();
        res.status(200).json({ message: "Request accepted" });
    } catch (error) {
        console.log("Error in acceptRequest controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// Decline a message request → remove sender from messageRequests
export const declineRequest = async (req, res) => {
    try {
        const { userId } = req.params;
        const loggedInUser = await User.findById(req.user._id);
        if (!loggedInUser) return res.status(404).json({ message: "User not found" });

        loggedInUser.messageRequests = loggedInUser.messageRequests.filter((id) => !id.equals(userId));
        await loggedInUser.save();
        res.status(200).json({ message: "Request declined" });
    } catch (error) {
        console.log("Error in declineRequest controller: ", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const getMessage = async (req, res) => {
    try {
        const { id: userToChatId } = req.params;
        const myId = req.user._id;
        const message = await Message.find({
            $or: [
                { senderId: myId, receiverId: userToChatId },
                { senderId: userToChatId, receiverId: myId },
            ],
        });
        res.status(200).json(message);
    } catch (error) {
        console.log("Error in getMessage controller: ", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const { id: receiverId } = req.params;
        const senderId = req.user._id;

        let imageUrl;
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }

        const newMessage = new Message({
            senderId,
            receiverId,
            text,
            image: imageUrl,
        });
        await newMessage.save();

        // Get receiver socket once and reuse
        const receiverSocketId = getReceiverSocketId(receiverId);

        // Check if sender is in receiver's contacts — if not, add to messageRequests
        const receiver = await User.findById(receiverId);
        if (receiver) {
            const senderIsContact = receiver.contacts.some((id) => id.equals(senderId));
            const alreadyRequested = receiver.messageRequests.some((id) => id.equals(senderId));

            if (!senderIsContact && !alreadyRequested) {
                receiver.messageRequests.push(senderId);
                await receiver.save();

                // Notify receiver in real-time of a new message request
                if (receiverSocketId) {
                    const senderInfo = await User.findById(senderId).select("-password");
                    io.to(receiverSocketId).emit("newMessageRequest", senderInfo);
                }
            }
        }

        // Deliver message via socket if receiver is online
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }

        res.status(201).json(newMessage);
    } catch (error) {
        console.log("Error in sendMessage controller:", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};