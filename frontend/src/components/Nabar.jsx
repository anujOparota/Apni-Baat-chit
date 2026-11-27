import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { LogOut, Menu, MessageSquare, Settings, User, X } from "lucide-react";

const Navbar = () => {
  const { logout, authUser} = useAuthStore();
  const { selectedUser } = useChatStore();
  const { pathname } = useLocation();
  const [menuPath, setMenuPath] = useState(null);
  const menuOpen = menuPath === pathname;
  const setMenuOpen = (open) => setMenuPath(open ? pathname : null);
  const menuRef = useRef(null);

  const hideOnMobile =
    pathname === "/login" || pathname === "/signup" || (pathname === "/" && !!selectedUser);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuPath(null);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuPath(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      className={`bg-base-100 border-b border-base-300 fixed w-full top-0 z-40 
    backdrop-blur-lg bg-base-100/80 ${hideOnMobile ? "max-lg:hidden" : ""}`}
    >
      <div className="container mx-auto px-4 h-16 max-lg:h-14">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-all">
              <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-lg font-bold">Apni Baat-Chit</h1>
            </Link>
          </div>

          {/* Desktop / tablet actions */}
          <div className="hidden lg:flex items-center gap-2">
            <Link
              to={"/settings"}
              className={`
              btn btn-sm gap-2 transition-colors
              
              `}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </Link>

            {authUser && (
              <>
                <Link to={"/profile"} className={`btn btn-sm gap-2`}>
                  <User className="size-5" />
                  <span className="hidden sm:inline">Profile</span>
                </Link>

                <button className="flex gap-2 items-center" onClick={logout}>
                  <LogOut className="size-5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>

          {/* Phone menu (hamburger) */}
          <div className="relative lg:hidden" ref={menuRef}>
            <button
              type="button"
              className="btn btn-square btn-ghost bg-base-200"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>

            {menuOpen && (
              <ul
                role="menu"
                className="menu absolute right-0 top-full mt-2 w-52 p-2 rounded-xl bg-base-100 border border-base-300 shadow-xl"
              >
                <li role="none">
                  <Link to="/settings" role="menuitem" className="py-3" onClick={() => setMenuOpen(false)}>
                    <Settings className="size-4" />
                    Settings
                  </Link>
                </li>
                {authUser && (
                  <>
                    <li role="none">
                      <Link to="/profile" role="menuitem" className="py-3" onClick={() => setMenuOpen(false)}>
                        <User className="size-4" />
                        Profile
                      </Link>
                    </li>
                    <li role="none">
                      <button
                        type="button"
                        role="menuitem"
                        className="py-3 text-error"
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                      >
                        <LogOut className="size-4" />
                        Logout
                      </button>
                    </li>
                  </>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;