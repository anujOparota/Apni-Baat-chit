import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import useViewportHeight from "../lib/useViewportHeight";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser, setSelectedUser } = useChatStore();
  const isChatOpen = !!selectedUser;

  useViewportHeight();

  useEffect(() => {
    if (!isChatOpen) return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;

    window.history.pushState({ ...window.history.state, chatOpen: true }, "");
    const onPopState = () => setSelectedUser(null);
    window.addEventListener("popstate", onPopState);

    return () => window.removeEventListener("popstate", onPopState);
  }, [isChatOpen, setSelectedUser]);

  return (
    <div className="h-screen bg-base-200 max-lg:h-[var(--app-h,100dvh)] max-lg:overflow-hidden">
      <div
        className={`flex items-center justify-center pt-20 px-4 max-lg:p-0 max-lg:items-stretch max-lg:h-full ${
          isChatOpen ? "max-lg:pt-0" : "max-lg:pt-14"
        }`}
      >
        <div className="bg-base-100 rounded-lg shadow-cl w-full max-w-6xl h-[calc(100vh-8rem)] max-lg:h-full max-lg:rounded-none max-lg:shadow-none">
          <div className="flex h-full rounded-lg overflow-hidden max-lg:rounded-none">
            <Sidebar className={isChatOpen ? "max-lg:hidden" : ""} />

            {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
          </div>
        </div>
      </div>
    </div>
  );
};
export default HomePage;
