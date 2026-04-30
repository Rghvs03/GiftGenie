"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { motion, AnimatePresence } from "framer-motion";
import NextImage from "next/image";
import {
  X,
  Send,
  User,
  Sparkles,
  Loader2,
  Paperclip,
  ImageIcon,
  Pointer,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface ChatbotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type ChatFilePart = {
  type: "file";
  mediaType: string;
  filename?: string;
  url: string;
};

export function ChatbotDrawer({ isOpen, onClose }: ChatbotDrawerProps) {
  const pathname = usePathname();
  const mode = pathname.startsWith("/admin") ? "seller" : "customer";

  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<ChatFilePart[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
    onError: (err) => {
      console.error("useChat Error:", err);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result;
        if (typeof url !== "string") return;

        setAttachments([
          {
            type: "file",
            mediaType: file.type || "application/octet-stream",
            filename: file.name,
            url,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || status === "streaming")
      return;

    const files = attachments;

    if (input.trim() && files.length > 0) {
      sendMessage(
        { text: input, files },
        {
          body: { mode },
        },
      );
    } else if (input.trim()) {
      sendMessage(
        { text: input },
        {
          body: { mode },
        },
      );
    } else if (files.length > 0) {
      sendMessage(
        { files },
        {
          body: { mode },
        },
      );
    }

    setInput("");
    setAttachments([]);
  };

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-100"
          />
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-100 lg:w-112.5 bg-background/95 backdrop-blur-2xl shadow-2xl z-101 flex flex-col border-l border-white/20"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/5 bg-white/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#C7F33E] flex items-center justify-center">
                  <NextImage
                    src="/images/gift_genie_mascot.webp"
                    alt="GiftGenie mascot"
                    width={28}
                    height={28}
                    className="object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-on-surface">
                    GiftGenie
                  </h3>
                  <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-primary-dark/60">
                    {mode === "customer"
                      ? "AI Gift Assistant"
                      : "Business Assistant"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 text-on-surface cursor-pointer focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div
              className={`flex-1 p-6 space-y-6 scrollbar-brand ${
                messages.length === 0 ? "overflow-y-hidden" : "overflow-y-auto"
              } bg-[#C7F33E]`}
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="mb-4 rounded-full bg-[#C7F33E]/15 p-2">
                    <NextImage
                      src="/images/gift_genie_mascot.webp"
                      alt="GiftGenie mascot"
                      width={72}
                      height={72}
                      className="object-contain"
                    />
                  </div>
                  <h4 className="font-serif text-xl font-bold mb-2 text-black">
                    Hello, I'm the Genie.
                  </h4>
                  <p className="text-sm font-medium text-black">
                    How can I help you{" "}
                    {mode === "customer"
                      ? "find the perfect gift"
                      : "optimize your store"}{" "}
                    today?
                  </p>
                </div>
              )}
              {messages.map((message) => (
                <div key={message.id}>
                  <div
                    className={`flex flex-col gap-2 ${message.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div className="flex items-center gap-2">
                      {message.role === "user" ? (
                        <>
                          <span className="font-sans text-[10px] uppercase font-bold tracking-widest text-primary-dark/50">
                            You
                          </span>
                          <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm">
                            <User className="w-3 h-3 text-on-surface" />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-6 h-6 rounded-full bg-[#C7F33E] flex items-center justify-center">
                            <Sparkles className="w-3 h-3 text-[#0F0F0F]" />
                          </div>
                          <span className="font-sans text-[10px] uppercase font-bold tracking-widest text-primary-dark/50">
                            Genie
                          </span>
                        </>
                      )}
                    </div>
                    <div
                      className={`px-5 py-4 rounded-2xl max-w-[90%] shadow-sm ${message.role === "user" ? "bg-[#0F0F0F] text-white rounded-tr-none" : "bg-white text-primary-dark rounded-tl-none border border-black/5"}`}
                    >
                      {(() => {
                        const textParts =
                          message.parts
                            ?.filter((p: any) => p.type === "text")
                            .map((p: any) => p.text)
                            .join("") || "";
                        const displayText =
                          (message as any).content || textParts;
                        return displayText ? (
                          <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                            {displayText}
                          </p>
                        ) : null;
                      })()}

                      {/* Render Attachments */}
                      {(
                        (message as any).experimental_attachments ||
                        message.parts
                          ?.filter((p: any) => p.type === "file")
                          .map((p: any) => ({
                            name: p.filename || p.file?.name || "attachment",
                            url: p.url || p.file?.url,
                          })) ||
                        []
                      ).map((att: any, i: number) => (
                        <div
                          key={i}
                          className="mt-2 rounded-xl overflow-hidden border border-white/10 group relative max-w-37.5"
                        >
                          <img
                            src={att.url}
                            alt="attachment"
                            className="w-full object-cover"
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-1 flex items-center gap-1 backdrop-blur-md">
                            <ImageIcon className="w-3 h-3 text-white" />
                            <span className="text-[10px] font-sans text-white truncate">
                              {att.name}
                            </span>
                          </div>
                        </div>
                      ))}

                      {/* Render AI Tools Inline */}
                      {(() => {
                        const toolList =
                          (message as any).toolInvocations ||
                          message.parts
                            ?.filter(
                              (p: any) =>
                                p.type?.startsWith("tool-") &&
                                p.type !== "tool-result" &&
                                p.type !== "tool-call",
                            )
                            .map((p: any) => ({
                              toolCallId: p.toolCallId,
                              toolName:
                                p.toolName || p.type.replace("tool-", ""),
                              state:
                                p.state || (p.output ? "result" : "calling"),
                              result: p.output || p.result,
                              args: p.input || p.args,
                            })) ||
                          [];

                        return toolList.map((toolInvocation: any) => {
                          const { toolName, toolCallId, state } =
                            toolInvocation;

                          // Safely support both legacy SDK schemas and Vercel AI SDK 6.0 'output-available' / 'output' streaming schemas
                          const isComplete =
                            state === "result" ||
                            state === "output-available" ||
                            "output" in toolInvocation ||
                            "result" in toolInvocation;
                          const outputData =
                            toolInvocation.output || toolInvocation.result;

                          if (isComplete) {
                            if (
                              toolName === "searchGifts" ||
                              toolName === "searchProducts"
                            ) {
                              const products = outputData;
                              if (!products || products.length === 0) {
                                return (
                                  <div
                                    key={toolCallId}
                                    className="mt-4 p-3 bg-background border border-black/10 text-primary-dark/80 rounded-xl text-xs font-medium flex items-center gap-2"
                                  >
                                    <Sparkles className="w-4 h-4 text-[#9AB03A]" />
                                    Sorry, I could not find the best picks for
                                    this exact filter yet. I am continuously
                                    improving. Share one more preference and I
                                    will refine the suggestions for you.
                                  </div>
                                );
                              }
                              return (
                                <div
                                  key={toolCallId}
                                  className="mt-5 flex flex-col gap-3 border-t border-black/5 pt-4"
                                >
                                  <p className="font-sans text-[10px] uppercase font-bold text-primary-dark/80 tracking-widest mb-1">
                                    Found Products:
                                  </p>
                                  {products.map((p: any) => (
                                    <div
                                      key={p.id}
                                      className="bg-background p-3 rounded-xl flex gap-3 cursor-pointer hover:bg-surface-container-high transition-colors border border-black/5"
                                    >
                                      {p.images?.[0] ? (
                                        <img
                                          src={p.images[0]}
                                          alt={p.name}
                                          className="w-14 h-14 object-cover rounded-lg shrink-0"
                                        />
                                      ) : (
                                        <div className="w-14 h-14 bg-black/5 rounded-lg shrink-0" />
                                      )}
                                      <div className="flex flex-col justify-center">
                                        <h4 className="font-serif font-bold text-sm line-clamp-1">
                                          {p.name}
                                        </h4>
                                        <p className="font-sans font-bold text-xs mt-1">
                                          ₹{p.price.toLocaleString("en-IN")}
                                        </p>
                                        {(p as any).reason ? (
                                          <p className="font-sans text-[10px] text-primary-dark/50 mt-1 line-clamp-1">
                                            {(p as any).reason}
                                          </p>
                                        ) : null}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              );
                            }
                          } else {
                            return (
                              <div
                                key={toolCallId}
                                className="mt-4 text-xs font-bold text-primary-dark/60 flex items-center gap-2 bg-background p-3 rounded-lg border border-black/5"
                              >
                                <Loader2 className="w-4 h-4 animate-spin" />
                                {toolName === "searchGifts" ||
                                toolName === "searchProducts"
                                  ? "Searching vault..."
                                  : "Thinking..."}
                              </div>
                            );
                          }
                        });
                      })()}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} className="h-4" />
            </div>

            {/* Input Form */}
            <div className="p-6 bg-white/80 backdrop-blur-md border-t border-black/5 flex flex-col gap-2">
              {error && (
                <div className="bg-red-50 text-red-500 text-xs font-bold p-2 rounded-lg text-center border border-red-100 mb-2">
                  API Error: {error.message}
                </div>
              )}
              <form
                onSubmit={handleSubmit}
                className="flex gap-2 bg-background rounded-full p-1.5 border-2 border-[#C7F33E] focus-within:border-[#C7F33E] focus-within:ring-2 focus-within:ring-[#C7F33E]/20 transition-all shadow-inner items-center"
              >
                {/* Upload Zone */}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-10 h-10 shrink-0 bg-[#0F0F0F] text-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <Paperclip className="w-5 h-5" color="#C7F33E" />
                </button>

                {/* Visual Attachment Feedback array in input */}
                {attachments.length > 0 && (
                  <div className="relative w-8 h-8 rounded-md overflow-hidden ring-2 ring-[#C7F33E]">
                    <img
                      src={attachments[0].url}
                      alt="attached"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setAttachments([])}
                      className="absolute -top-1 -right-1 bg-red-500 rounded-full text-white w-4 h-4 flex items-center justify-center text-[10px]"
                    >
                      ×
                    </button>
                  </div>
                )}

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask the Genie..."
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus:border-0 appearance-none shadow-none font-sans text-sm font-medium px-2 py-2 placeholder:text-black/70"
                />
                <button
                  type="submit"
                  disabled={
                    status === "streaming" ||
                    (!input?.trim() && attachments.length === 0)
                  }
                  className="w-10 h-10 shrink-0 bg-[#0F0F0F] text-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <Send className="w-4 h-4" color="#C7F33E" />
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
