"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/hooks/use-toast";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { Message, User } from "@/model/user";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { RefreshCcw, X, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import ProfileShare from "@/components/ProfileShare";

export default function DashboardPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSwitchLoading, setIsSwitchLoading] = useState(false);

    const { toast } = useToast();
    const { data: session, status } = useSession();

    const [acceptMessages, setAcceptMessages] = useState<boolean>(true);

    // Fetch accept messages setting
    const fetchAcceptStatus = useCallback(async () => {
        setIsSwitchLoading(true);
        try {
            const res = await axios.get<ApiResponse<boolean>>("/api/accept-messages");
            setAcceptMessages(res.data.isAcceptingMessages ?? false);
        } catch (error) {
            console.error("Failed to fetch settings:", error);
            // Don't show toast on initial load to prevent spam
        } finally {
            setIsSwitchLoading(false);
        }
    }, []);

    // Fetch messages
    const fetchMessages = useCallback(
        async (refresh: boolean = false) => {
            setIsLoading(true);
            try {
                const res = await axios.get<ApiResponse<Message[]>>("/api/get-messages");
                setMessages(res.data.messages || []);
                if (refresh) {
                    toast("Showing latest messages", "success");
                }
            } catch (error) {
                console.error("Failed to fetch messages:", error);
                // Only show toast on manual refresh to prevent spam on initial load
                if (refresh) {
                    const axiosError = error as AxiosError<ApiResponse<unknown>>;
                    toast(
                        axiosError.response?.data.message || "Failed to fetch messages",
                        "error"
                    );
                }
            } finally {
                setIsLoading(false);
            }
        },
        [toast]
    );

    useEffect(() => {
        if (status !== "authenticated") return;
        fetchAcceptStatus();
        fetchMessages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    // Handle toggle
    const handleSwitchChange = async () => {
        try {
            const res = await axios.post<ApiResponse<boolean>>("/api/accept-messages", {
                acceptMessages: !acceptMessages,
            });
            setAcceptMessages(!acceptMessages);
            toast(
                `Messages ${!acceptMessages ? "enabled" : "disabled"}`,
                "success"
            );
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse<boolean>>;
            toast(
                axiosError.response?.data.message || "Failed to update",
                "error"
            );
        }
    };

    // Delete message
    const handleDeleteMessage = async (messageId: string) => {
        try {
            await axios.delete(`/api/delete-message/${messageId}`);
            setMessages(messages.filter((m) => String(m._id) !== messageId));
            toast("Message deleted", "success");
        } catch (error) {
            toast("Failed to delete message", "error");
        }
    };

    const username = (session?.user as User)?.username;
    const baseUrl = typeof window !== "undefined" ? `${window.location.protocol}//${window.location.host}` : "";
    const profileUrl = `${baseUrl}/u/${username}`;

    if (status === "loading") return <div className="p-8 text-center text-white bg-gray-900 min-h-screen flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8" /></div>;
    if (!session) return <div className="p-8 text-center text-white bg-gray-900 min-h-screen flex items-center justify-center">Please sign in to view dashboard</div>;

    return (
        <div className="min-h-screen bg-gray-900 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-extrabold text-white mb-8">User Dashboard</h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Left Column: Analytics & Settings */}
                    <div className="md:col-span-2 space-y-6">
                        <AnalyticsDashboard />

                        {/* Accept Messages Toggle */}
                        <Card className="shadow-lg bg-gray-800 border-gray-700">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-lg font-bold text-white">Accept Messages:</p>
                                        <span className="text-sm text-gray-400 font-semibold">
                                            {acceptMessages ? "On" : "Off"}
                                        </span>
                                    </div>
                                    <Switch
                                        checked={acceptMessages}
                                        onCheckedChange={handleSwitchChange}
                                        disabled={isSwitchLoading}
                                        className="data-[state=checked]:bg-blue-600"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Share Profile */}
                    <div className="md:col-span-1">
                        <ProfileShare profileUrl={profileUrl} username={username || ''} />
                    </div>
                </div>

                {/* Refresh Button */}
                <div className="mb-6">
                    <Button
                        variant="outline"
                        onClick={() => fetchMessages(true)}
                        disabled={isLoading}
                        className="flex items-center gap-2 border-gray-700 bg-gray-800 text-white hover:bg-gray-700 hover:text-blue-400"
                    >
                        <RefreshCcw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                        {isLoading ? "Refreshing..." : "Refresh Messages"}
                    </Button>
                </div>

                {/* Messages Grid */}
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-white">Messages</h2>
                    {messages.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {messages.map((message) => (
                                <Card
                                    key={String(message._id)}
                                    className="relative hover:shadow-xl transition-all border-gray-700 bg-gray-800 text-white hover:border-blue-500/50"
                                >
                                    <CardContent className="p-6">
                                        <button
                                            onClick={() => handleDeleteMessage(String(message._id))}
                                            className="absolute top-3 right-3 text-red-400 hover:bg-red-900/20 rounded-full p-2 transition"
                                            aria-label="Delete message"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                        <p className="text-lg text-gray-200 pr-10 mb-3">
                                            {message.content}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {new Date(message.createdAt).toLocaleString()}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Card className="shadow-lg bg-gray-800 border-gray-700">
                            <CardContent className="p-12 text-center">
                                <p className="text-gray-400 text-lg">
                                    No messages to display.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
