import express from "express"
import { protectRoute } from "../middleware/authmiddleware.js";
import {
    getMessage,
    getUsersForSidebar,
    sendMessage,
    searchUserByEmail,
    addContact,
    getMessageRequests,
    acceptRequest,
    declineRequest,
} from "../controllers/messagecontroller.js";

const router = express.Router();

// Contacts
router.get("/users", protectRoute, getUsersForSidebar);
router.get("/users/search", protectRoute, searchUserByEmail);
router.post("/contacts/add/:userId", protectRoute, addContact);

// Message Requests
router.get("/requests", protectRoute, getMessageRequests);
router.post("/requests/accept/:userId", protectRoute, acceptRequest);
router.post("/requests/decline/:userId", protectRoute, declineRequest);

// Messages
router.get("/:id", protectRoute, getMessage);
router.post("/send/:id", protectRoute, sendMessage);

export default router;