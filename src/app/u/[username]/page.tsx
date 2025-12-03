"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCcw } from "lucide-react";
import { messageSchema } from "@/schemas/messageSchema";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function PublicProfilePage() {
    const params = useParams<{ username: string }>();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [suggestedMessages, setSuggestedMessages] = useState<string[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

    const form = useForm<z.infer<typeof messageSchema>>({
        resolver: zodResolver(messageSchema),
        defaultValues: {
            content: "",
        },
    });

    useEffect(() => {
        const trackView = async () => {
            try {
                await axios.post("/api/analytics/track", {
                    username: params.username,
                    event: "profile_viewed",
                    metadata: { source: "public_link" }
                });
            } catch (error) {
                console.error("Failed to track view", error);
            }
        };
        if (params.username) {
            trackView();
        }
    }, [params.username]);

    const fetchSuggestedMessages = async () => {
        setIsLoadingSuggestions(true);
        try {
            const response = await fetch("/api/suggest-messages", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Failed to fetch suggestions");
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let fullText = "";

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    fullText += decoder.decode(value, { stream: true });
                }
            }

            const messages = fullText
                .split("||")
                .map((msg) => msg.trim())
                .filter((msg) => msg.length > 0);

            setSuggestedMessages(messages);
        } catch (error) {
            console.error("Error fetching suggestions:", error);
            toast("Failed to load suggestions", "error");
        } finally {
            setIsLoadingSuggestions(false);
        }
    };

    const handleSuggestionClick = (message: string) => {
        form.setValue("content", message);
    };

    const onSubmit = async (data: z.infer<typeof messageSchema>) => {
        setIsSubmitting(true);
        try {
            const response = await axios.post<ApiResponse<unknown>>("/api/send-message", {
                username: params.username,
                content: data.content,
            });

            toast(response.data.message || "Message sent successfully", "success");
            form.reset();
        } catch (error) {
            console.error("Error sending message:", error);
            const axiosError = error as AxiosError<ApiResponse<unknown>>;
            let errorMessage = axiosError.response?.data.message;
            toast(errorMessage || "Failed to send message", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-extrabold text-gray-900 mb-2">
                        Public Profile Link
                    </h1>
                    <p className="text-lg text-gray-600">
                        Send Anonymous Message to <span className="font-bold text-gray-900">@{params.username}</span>
                    </p>
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                                name="content"
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-lg font-semibold text-gray-700">
                                            Write your anonymous message here
                                        </FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Type your message..."
                                                className="resize-none min-h-[150px] text-base border-2 focus:border-blue-500 transition"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition"
                                type="submit"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending...
                                    </>
                                ) : (
                                    "Send It"
                                )}
                            </Button>
                        </form>
                    </Form>
                </div>

                <Separator className="my-8" />

                {/* Suggest Messages Section */}
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Suggest Messages</h2>
                        <Button
                            onClick={fetchSuggestedMessages}
                            disabled={isLoadingSuggestions}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            {isLoadingSuggestions ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Loading...
                                </>
                            ) : (
                                <>
                                    <RefreshCcw className="w-4 h-4" />
                                    Get Suggestions
                                </>
                            )}
                        </Button>
                    </div>

                    <p className="text-gray-600 mb-6">
                        Click on any message below to select it.
                    </p>

                    {suggestedMessages.length > 0 ? (
                        <div className="space-y-3">
                            {suggestedMessages.map((message, index) => (
                                <Card
                                    key={index}
                                    className="cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] border-2 hover:border-blue-500"
                                    onClick={() => handleSuggestionClick(message)}
                                >
                                    <CardContent className="p-4">
                                        <p className="text-gray-800">{message}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            Click "Get Suggestions" to see AI-generated message ideas
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-sm text-gray-600">
                        Want to receive messages too?{" "}
                        <Link href="/sign-up" className="text-blue-600 hover:text-blue-800 font-semibold">
                            Create your account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
