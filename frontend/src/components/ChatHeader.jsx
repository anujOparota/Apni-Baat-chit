import { ArrowLeft, X } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const isOnline = onlineUsers.includes(selectedUser._id);

  const closeChat = () => {
    if (window.history.state?.chatOpen) window.history.back();
    else setSelectedUser(null);
  };

  return (
    <div className="p-2.5 border-b border-base-300 max-lg:px-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {/* Back (phones only) */}
          <button
            type="button"
            onClick={closeChat}
            aria-label="Back to contacts"
            className="lg:hidden btn btn-ghost btn-circle btn-sm -ml-1"
          >
            <ArrowLeft className="size-5" />
          </button>

          {/* Avatar */}
          <div className="avatar">
            <div className="size-10 rounded-full relative">
              <img src={selectedUser.profilePic || "/avatar.png"} alt={selectedUser.fullName} />
            </div>
          </div>

          {/* User info */}
          <div className="min-w-0">
            <h3 className="font-medium truncate">{selectedUser.fullName}</h3>
            <p className="text-sm text-base-content/70 flex items-center gap-1.5">
              <span
                className={`lg:hidden size-2 rounded-full ${isOnline ? "bg-green-500" : "bg-zinc-500"}`}
              />
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={closeChat}
          aria-label="Close chat"
          className="shrink-0 max-lg:p-2 max-lg:rounded-full max-lg:hover:bg-base-200"
        >
          <X />
        </button>
      </div>
    </div>
  );
};
export default ChatHeader;
