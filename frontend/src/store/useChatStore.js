import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
    messages: [],
    users: [],
    selectedUser: null,
    isUsersLoading: false,
    isMessagesLoading: false,

    // Search state
    searchResult: null,
    isSearching: false,

    // Message Requests state
    messageRequests: [],
    isRequestsLoading: false,

    // Contacts 

    getUsers: async () => {
        set({ isUsersLoading: true });
        try {
            const res = await axiosInstance.get("/messages/users");
            set({ users: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load contacts");
        } finally {
            set({ isUsersLoading: false });
        }
    },

    searchUser: async (email) => {
        set({ isSearching: true, searchResult: null });
        try {
            const res = await axiosInstance.get(`/messages/users/search?email=${encodeURIComponent(email)}`);
            set({ searchResult: res.data });
        } catch (error) {
            set({ searchResult: null });
            toast.error(error.response?.data?.message || "User not found");
        } finally {
            set({ isSearching: false });
        }
    },

    addContact: async (userId) => {
        try {
            await axiosInstance.post(`/messages/contacts/add/${userId}`);
            toast.success("Contact added!");
            get().getUsers();
            // Optimistically mark search result as already a contact
            set((state) => ({
                searchResult: state.searchResult ? { ...state.searchResult, isContact: true } : null,
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to add contact");
        }
    },

    clearSearch: () => set({ searchResult: null, isSearching: false }),

    // Message Requests 

    getMessageRequests: async () => {
        set({ isRequestsLoading: true });
        try {
            const res = await axiosInstance.get("/messages/requests");
            set({ messageRequests: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load requests");
        } finally {
            set({ isRequestsLoading: false });
        }
    },

    acceptRequest: async (userId) => {
        try {
            await axiosInstance.post(`/messages/requests/accept/${userId}`);
            toast.success("Request accepted! Contact added.");
            // Remove from requests list, refresh contacts
            set((state) => ({
                messageRequests: state.messageRequests.filter((u) => u._id !== userId),
            }));
            get().getUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to accept request");
        }
    },

    declineRequest: async (userId) => {
        try {
            await axiosInstance.post(`/messages/requests/decline/${userId}`);
            toast.success("Request declined.");
            set((state) => ({
                messageRequests: state.messageRequests.filter((u) => u._id !== userId),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to decline request");
        }
    },

    // Called from Sidebar on mount — listens for real-time new request notifications
    subscribeToRequests: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;
        socket.on("newMessageRequest", (senderInfo) => {
            set((state) => {
                // Avoid duplicates — compare as strings since _id is serialized from ObjectId
                const alreadyExists = state.messageRequests.some(
                    (u) => u._id.toString() === senderInfo._id.toString()
                );
                if (alreadyExists) return {};
                return { messageRequests: [senderInfo, ...state.messageRequests] };
            });
            toast(`📩 New message request from ${senderInfo.fullName}`, { icon: "👋" });
        });
    },

    unsubscribeFromRequests: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;
        socket.off("newMessageRequest");
    },

    // Messages 

    getMessages: async (userId) => {
        set({ isMessagesLoading: true });
        try {
            const res = await axiosInstance.get(`/messages/${userId}`);
            set({ messages: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load messages");
        } finally {
            set({ isMessagesLoading: false });
        }
    },

    sendMessage: async (messageData) => {
        const { selectedUser, messages } = get();
        try {
            const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
            set({ messages: [...messages, res.data] });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send message");
        }
    },

    subscribeToMessages: () => {
        const { selectedUser } = get();
        if (!selectedUser) return;
        const socket = useAuthStore.getState().socket;
        if (!socket) return;
        socket.on("newMessage", (newMessage) => {
            // Use toString() because ObjectIds from socket are serialized and won't match with ===
            if (newMessage.senderId.toString() !== selectedUser._id.toString()) return;
            set({ messages: [...get().messages, newMessage] });
        });
    },

    unsubscribeFromMessages: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;
        socket.off("newMessage");
    },

    setSelectedUser: (selectedUser) => set({ selectedUser }),
}));