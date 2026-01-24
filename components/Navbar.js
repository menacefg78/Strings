"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { useUser } from "@clerk/nextjs";
import ThemeToggle from "@/components/ui/ThemeToggle";
import NotificationsDropdown from "@/components/notifications/NotificationsDropdown";

export default function Navbar() {
    const { user } = useUser();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [unreadMessages, setUnreadMessages] = useState(0);
    const [refreshingMessages, setRefreshingMessages] = useState(false);
    const pathname = usePathname();

    // Fetch unread message count
    const fetchUnreadMessages = async () => {
        if (!user) return;
        
        try {
            const response = await fetch('/api/conversations');
            const data = await response.json();
            if (data.conversations) {
                const totalUnread = data.conversations.reduce(
                    (acc, conv) => acc + (conv.unreadCount || 0),
                    0
                );
                setUnreadMessages(totalUnread);
            }
        } catch (error) {
            console.error('Failed to fetch unread messages:', error);
        }
    };

    useEffect(() => {
        if (!user) return;

        fetchUnreadMessages();
        // Poll every 30 seconds
        const interval = setInterval(fetchUnreadMessages, 30000);
        return () => clearInterval(interval);
    }, [user]);

    const handleRefreshMessages = async () => {
        setRefreshingMessages(true);
        await fetchUnreadMessages();
        setRefreshingMessages(false);
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const closeMenu = () => setIsOpen(false);

    const isActive = (path) => pathname === path;

    return (
        <nav
            className={`fixed w-full top-0 left-0 z-50 transition-all duration-300 ${
                scrolled
                    ? "bg-[#0a0a0f]/95 dark:bg-[#0a0a0f]/95 backdrop-blur-md shadow-lg border-b border-blue-500/30"
                    : "bg-gradient-to-r from-[#0f0f1a] via-[#1a1a2e] to-[#0f0f1a] text-white shadow-md border-b border-blue-500/20"
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-14 sm:h-16 items-center">
                    {/* Logo */}
                    <Link
                        href="/"
                        className="text-xl sm:text-2xl font-extrabold tracking-wide hover:scale-105 transition-transform duration-200 flex items-center gap-2 group"
                    >
                        <span className={`${scrolled ? "text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400" : ""} neon-blue`}>
                            Strings
                        </span>
                        <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
                        <div className="flex space-x-1">
                            {[
                                { href: "/", label: "Home" },
                                { href: "/forums", label: "Forums" },
                                { href: "/users", label: "Users" },
                                {
                                    href: "/messages",
                                    label: "Messages",
                                    badge: unreadMessages > 0 ? unreadMessages : null,
                                    onRefresh: handleRefreshMessages,
                                    refreshing: refreshingMessages
                                },
                                { href: "/profile", label: "Profile" },
                            ].map((link) => (
                                <div key={link.href} className="flex items-center gap-1">
                                    <Link
                                        href={link.href}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative group ${
                                            isActive(link.href)
                                                ? scrolled
                                                    ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white"
                                                    : "bg-blue-500/20 backdrop-blur-sm border border-blue-500/30"
                                                : scrolled
                                                    ? "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
                                                    : "hover:bg-blue-500/10 text-gray-200"
                                        }`}
                                    >
                                        {link.label}
                                        {link.badge && (
                                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                                {link.badge > 9 ? '9+' : link.badge}
                                            </span>
                                        )}
                                        {isActive(link.href) && (
                                            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-400 transform origin-left animate-pulse"></span>
                                        )}
                                    </Link>
                                    {link.href === '/messages' && unreadMessages > 0 && (
                                        <button
                                            onClick={link.onRefresh}
                                            disabled={link.refreshing}
                                            className="p-1 text-gray-400 hover:text-white transition-colors"
                                            title="Refresh"
                                        >
                                            <svg
                                                className={`w-3 h-3 ${link.refreshing ? 'animate-spin' : ''}`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Theme Toggle */}
                        <div className="mx-1 lg:mx-2">
                            <ThemeToggle />
                        </div>

                        {/* Notifications */}
                        {user && (
                            <div className="mx-1">
                                <NotificationsDropdown />
                            </div>
                        )}

                        {/* Desktop UserButton */}
                        <div className="ml-2 lg:ml-4 flex items-center gap-2">
                            <div className="h-6 w-px bg-blue-500/30"></div>
                            <div className="hover:scale-110 transition-transform duration-200">
                                <UserButton afterSignOutUrl="/" />
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className={`md:hidden focus:outline-none transition-all duration-200 p-2 rounded-lg ${
                            scrolled ? "hover:bg-gray-100 dark:hover:bg-gray-800" : "hover:bg-blue-500/10"
                        }`}
                        aria-label="Toggle menu"
                        aria-expanded={isOpen}
                    >
                        <div className="relative w-5 h-5 sm:w-6 sm:h-6">
                            <span
                                className={`absolute h-0.5 w-5 sm:w-6 bg-current transform transition-all duration-300 ${
                                    isOpen ? "rotate-45 top-2.5" : "top-1"
                                }`}
                            ></span>
                            <span
                                className={`absolute h-0.5 w-5 sm:w-6 bg-current top-2.5 transition-all duration-300 ${
                                    isOpen ? "opacity-0" : "opacity-100"
                                }`}
                            ></span>
                            <span
                                className={`absolute h-0.5 w-5 sm:w-6 bg-current transform transition-all duration-300 ${
                                    isOpen ? "-rotate-45 top-2.5" : "top-4"
                                }`}
                            ></span>
                        </div>
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            <div
                className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                } ${
                    scrolled
                        ? "bg-white/95 dark:bg-[#0a0a0f]/95 backdrop-blur-md border-t border-blue-500/20"
                        : "bg-[#0f0f1a]/95 dark:bg-[#0f0f1a]/95 border-t border-blue-500/20"
                }`}
            >
                <div className="px-4 pt-2 pb-4 space-y-1">
                    {[
                        { href: "/", label: "Home" },
                        { href: "/forums", label: "Forums" },
                        { href: "/users", label: "Users" },
                        { href: "/messages", label: "Messages", badge: unreadMessages > 0 ? unreadMessages : null },
                        { href: "/profile", label: "Profile" },
                    ].map((link, index) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`block py-3 px-4 rounded-lg transition-all duration-200 transform hover:translate-x-2 ${
                                isActive(link.href)
                                    ? scrolled
                                        ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold"
                                        : "bg-blue-500/20 backdrop-blur-sm border border-blue-500/30 font-semibold"
                                    : scrolled
                                        ? "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
                                        : "hover:bg-blue-500/10 text-gray-200"
                            }`}
                            onClick={closeMenu}
                            style={{
                                animationDelay: `${index * 50}ms`,
                                animation: isOpen ? "slideIn 0.3s ease-out forwards" : "none",
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <span>{link.label}</span>
                                {link.badge && (
                                    <span className="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                                        {link.badge > 9 ? '9+' : link.badge}
                                    </span>
                                )}
                            </div>
                        </Link>
                    ))}

                    {/* Mobile Theme Toggle */}
                    <div className="py-3 px-4 flex items-center gap-3 border-t border-blue-500/20 mt-2 pt-4">
                        <span className={`text-sm ${scrolled ? "text-gray-600 dark:text-gray-400" : "text-blue-300"}`}>
                            Theme
                        </span>
                        <ThemeToggle />
                    </div>

                    {/* Mobile UserButton */}
                    <div className="py-3 px-4 flex items-center gap-3 border-t border-blue-500/20 mt-2 pt-4">
                        <div className="hover:scale-110 transition-transform duration-200">
                            <UserButton afterSignOutUrl="/" />
                        </div>
                        <span className={`text-sm ${scrolled ? "text-gray-600 dark:text-gray-400" : "text-blue-300"}`}>
                            Account
                        </span>
                    </div>
                </div>
            </div>
        </nav>
    );
}
