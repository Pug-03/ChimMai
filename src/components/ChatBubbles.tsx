import Mascot from "./Mascot";
import type { ChatMessage } from "../lib/types";

/** One chat message: the mascot's replies on the left, the user's on the right. */
export function ChatBubble({ message }: { message: ChatMessage }) {
  return message.from === "ai" ? (
    <div className="flex items-end gap-2">
      <Mascot size={40} className="shrink-0" />
      <div className="max-w-[85%] whitespace-pre-line rounded-3xl rounded-bl-md bg-white px-4 py-3 text-lg leading-relaxed shadow-md">
        {message.text}
      </div>
    </div>
  ) : (
    <div className="flex justify-end">
      <div className="max-w-[85%] whitespace-pre-line rounded-3xl rounded-br-md bg-leaf-600 px-4 py-3 text-lg leading-relaxed text-white shadow-md">
        {message.text}
      </div>
    </div>
  );
}

/** "AI is typing" bubble. */
export function TypingBubble() {
  return (
    <div className="flex items-end gap-2">
      <Mascot size={40} mood="thinking" className="shrink-0" />
      <div className="flex gap-1.5 rounded-3xl rounded-bl-md bg-white px-5 py-4 shadow-md">
        <span className="typing-dot h-3 w-3 rounded-full bg-bark-500" />
        <span className="typing-dot h-3 w-3 rounded-full bg-bark-500" />
        <span className="typing-dot h-3 w-3 rounded-full bg-bark-500" />
      </div>
    </div>
  );
}
