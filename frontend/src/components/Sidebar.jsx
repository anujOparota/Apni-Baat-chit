import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import {
  Users,
  Search,
  UserPlus,
  UserCheck,
  X,
  Loader2,
  Inbox,
  CheckCheck,
  XCircle,
} from "lucide-react";

const Sidebar = ({ className = "" }) => {
  const {
    getUsers, users, selectedUser, setSelectedUser, isUsersLoading,
    searchUser, addContact, clearSearch, searchResult, isSearching,
    getMessageRequests, messageRequests, isRequestsLoading,
    acceptRequest, declineRequest,
    subscribeToRequests, unsubscribeFromRequests,
  } = useChatStore();

  const { onlineUsers } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [activeTab, setActiveTab] = useState("contacts"); // "contacts" | "requests"

  useEffect(() => {
    getUsers();
    getMessageRequests();
    subscribeToRequests();
    return () => unsubscribeFromRequests();
  }, [getUsers, getMessageRequests, subscribeToRequests, unsubscribeFromRequests]);

  const filteredUsers = showOnlineOnly
    ? users.filter((user) => onlineUsers.includes(user._id))
    : users;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchEmail.trim()) searchUser(searchEmail.trim());
  };

  const handleClearSearch = () => {
    setSearchEmail("");
    clearSearch();
  };


  return (
    <aside className={`h-full w-full lg:w-72 lg:border-r border-base-300 flex flex-col transition-all duration-200 ${className}`}>
      
      {/* ── Header ── */}
      <div className="border-b border-base-300 w-full p-5 max-lg:p-4">
        {/* Tab switcher */}
        <div className="flex gap-1 mb-4">
          <button
            onClick={() => setActiveTab("contacts")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 max-lg:py-2.5 rounded-lg max-lg:rounded-xl text-sm font-medium transition-colors
              ${activeTab === "contacts" ? "bg-primary text-primary-content" : "hover:bg-base-300"}`}
          >
            <Users className="size-4" />
            Contacts
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 max-lg:py-2.5 rounded-lg max-lg:rounded-xl text-sm font-medium transition-colors relative
              ${activeTab === "requests" ? "bg-primary text-primary-content" : "hover:bg-base-300"}`}
          >
            <Inbox className="size-4" />
            Requests
            {messageRequests.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-error-content text-[10px] font-bold flex items-center justify-center">
                {messageRequests.length > 9 ? "9+" : messageRequests.length}
              </span>
            )}
          </button>
        </div>

        {/* Search bar — only on Contacts tab */}
        {activeTab === "contacts" && (
          <>
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="lg:hidden absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-base-content/40 pointer-events-none" />
                <input
                  type="email"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="Search by email..."
                  enterKeyHint="search"
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="input input-sm input-bordered w-full pr-8 text-sm max-lg:h-11 max-lg:pl-10 max-lg:pr-10 max-lg:text-base max-lg:rounded-xl"
                />
                {searchEmail && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors max-lg:right-3 max-lg:p-1"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="btn btn-sm btn-primary max-lg:hidden"
                disabled={isSearching || !searchEmail.trim()}
              >
                {isSearching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
              </button>
            </form>

            {/* Search Result Card */}
            {searchResult && (
              <div className="mt-3 flex items-center gap-3 p-2.5 rounded-xl bg-base-200 border border-base-300">
                <div className="relative shrink-0">
                  <img
                    src={searchResult.profilePic || "/avatar.png"}
                    alt={searchResult.fullName}
                    className="size-10 object-cover rounded-full"
                  />
                  {onlineUsers.includes(searchResult._id) && (
                    <span className="absolute bottom-0 right-0 size-2.5 bg-green-500 rounded-full ring-2 ring-base-200" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{searchResult.fullName}</p>
                  <p className="text-xs text-base-content/50 truncate">{searchResult.email}</p>
                </div>
                {searchResult.isContact ? (
                  <div className="flex items-center gap-1 text-xs text-success font-medium shrink-0" title="Already in contacts">
                    <UserCheck className="size-4" />
                    <span className="hidden xl:block max-lg:block">Added</span>
                  </div>
                ) : (
                  <button
                    onClick={() => addContact(searchResult._id)}
                    className="btn btn-xs btn-primary shrink-0 max-lg:h-9 max-lg:min-h-9 max-lg:px-3 max-lg:text-sm"
                    title="Add to contacts"
                  >
                    <UserPlus className="size-3.5" />
                    <span className="hidden xl:block max-lg:block">Add</span>
                  </button>
                )}
              </div>
            )}

            {/* Online filter toggle */}
            <div className="mt-3 flex items-center gap-2">
              <label className="cursor-pointer flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={showOnlineOnly}
                  onChange={(e) => setShowOnlineOnly(e.target.checked)}
                  className="checkbox checkbox-sm max-lg:rounded-full"
                />
                <span className="text-sm">Show online only</span>
              </label>
              <span className="text-xs text-zinc-500">({Math.max(0, onlineUsers.length - 1)} online)</span>
            </div>
          </>
        )}
      </div>

      {/* ── Body ── */}
      <div className="overflow-y-auto w-full py-3 flex-1 max-lg:py-1">

        {/* CONTACTS TAB */}
        {activeTab === "contacts" && (
          <>
            {isUsersLoading ? (
              <SidebarSkeleton />
            ) : (
              <>
                {filteredUsers.map((user) => (
                  <button
                    key={user._id}
                    onClick={() => setSelectedUser(user)}
                    className={`
                      w-full p-3 flex items-center gap-3 max-lg:px-4 max-lg:gap-4
                      hover:bg-base-300 transition-colors
                      ${selectedUser?._id === user._id ? "bg-base-300 ring-1 ring-base-300" : ""}
                    `}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={user.profilePic || "/avatar.png"}
                        alt={user.fullName}
                        className="size-12 max-lg:size-14 object-cover rounded-full"
                      />
                      {onlineUsers.includes(user._id) && (
                        <span className="absolute bottom-0 right-0 size-3 max-lg:size-3.5 bg-green-500 rounded-full ring-2 ring-zinc-900" />
                      )}
                    </div>
                    <div className="text-left min-w-0">
                      <div className="font-medium truncate max-lg:text-base">{user.fullName}</div>
                      <div className="text-sm text-zinc-400 flex items-center gap-1.5">
                        <span
                          className={`lg:hidden size-2 rounded-full ${
                            onlineUsers.includes(user._id) ? "bg-green-500" : "bg-zinc-500"
                          }`}
                        />
                        {onlineUsers.includes(user._id) ? "Online" : "Offline"}
                      </div>
                    </div>
                  </button>
                ))}

                {filteredUsers.length === 0 && (
                  <div className="text-center text-zinc-500 py-8 px-4">
                    <Users className="size-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No contacts yet.</p>
                    <p className="text-xs opacity-60 mt-1">Search by email to add someone.</p>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* REQUESTS TAB */}
        {activeTab === "requests" && (
          <>
            {isRequestsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="size-6 animate-spin opacity-50" />
              </div>
            ) : messageRequests.length === 0 ? (
              <div className="text-center text-zinc-500 py-8 px-4">
                <Inbox className="size-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No message requests.</p>
                <p className="text-xs opacity-60 mt-1">When someone messages you for the first time, they'll appear here.</p>
              </div>
            ) : (
              messageRequests.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3 p-3 max-lg:px-4 hover:bg-base-200 transition-colors"
                >
                  {/* Avatar + online dot */}
                  <div className="relative shrink-0">
                    <img
                      src={user.profilePic || "/avatar.png"}
                      alt={user.fullName}
                      className="size-12 object-cover rounded-full"
                    />
                    {onlineUsers.includes(user._id) && (
                      <span className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full ring-2 ring-zinc-900" />
                    )}
                  </div>

                  {/* Name + email — desktop only */}
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-medium text-sm truncate">{user.fullName}</span>
                    <span className="text-xs text-base-content/50 truncate">{user.email}</span>
                  </div>

                  {/* Accept / Decline buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => acceptRequest(user._id)}
                      className="btn btn-xs btn-success gap-1 max-lg:h-9 max-lg:min-h-9 max-lg:px-3 max-lg:text-sm"
                      title="Accept"
                    >
                      <CheckCheck className="size-3.5" />
                      Accept
                    </button>
                    <button
                      onClick={() => declineRequest(user._id)}
                      className="btn btn-xs btn-ghost gap-1 text-error hover:bg-error hover:text-error-content max-lg:h-9 max-lg:min-h-9 max-lg:px-3 max-lg:text-sm"
                      title="Decline"
                    >
                      <XCircle className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
