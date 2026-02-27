"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { MessageSquare, Send, Loader2, User as UserIcon, Trash2, ChevronDown, Pin } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function CommentSection({ treeId, instantId, instants = [] }) {
  const { data: session } = useSession();
  const [comments, setComments] = useState([]);
  const [replyTo, setReplyTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    fetchComments();
  }, [treeId, instantId]);

  const fetchComments = async () => {
    try {
      const url = treeId
        ? `/api/trees/${treeId}/comments`
        : `/api/instants/${instantId}/comments`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch comments");
      const data = await res.json();
      setComments(data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm(t("confirmDeleteComment"))) return;
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ message: "Unknown error" }));
        throw new Error(errData.message || "Failed to delete comment");
      }
      fetchComments();
    } catch (error) {
      console.error("Error deleting comment:", error);
      alert(error.message);
    }
  };

  // Separate top-level comments from replies
  const topLevel = comments.filter((c) => !c.parent);
  const allReplies = comments.filter((c) => c.parent);

  // Build a lookup: parentId -> [reply, reply, ...]
  const repliesByParent = {};
  for (const r of allReplies) {
    const pid = typeof r.parent === "object" ? r.parent._id || r.parent : r.parent;
    if (!repliesByParent[pid]) repliesByParent[pid] = [];
    repliesByParent[pid].push(r);
  }

  // Helper to get instant label
  const getInstantLabel = (iid) => {
    if (!iid) return null;
    const found = instants.find((i) => i._id === iid);
    if (!found) return null;
    return `${new Date(found.createdAt).toLocaleDateString()} — ${found.healthStatus || "N/A"}`;
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 px-1">
        <MessageSquare size={20} className="text-forest-600" />
        <h2 className="text-xl font-bold text-forest-900">{t("discussion")}</h2>
        <span className="text-xs text-forest-600 bg-forest-50 px-2 py-0.5 rounded-full border border-forest-100">
          {comments.length}
        </span>
      </div>

      <div className="bg-white border border-forest-100 rounded-3xl p-5 space-y-6 shadow-sm">
        {/* Top-level comment form */}
        {session ? (
          <CommentForm
            treeId={treeId}
            instantId={instantId}
            session={session}
            onSuccess={fetchComments}
            instants={instants}
          />
        ) : (
          <p className="text-sm text-gray-500 text-center py-4 italic">
            {t("loginToParticipate")}
          </p>
        )}

        {/* Comment list */}
        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-forest-800">
          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="animate-spin text-forest-500" size={24} />
            </div>
          ) : topLevel.length > 0 ? (
            topLevel.map((comment) => (
              <TopLevelComment
                key={comment._id}
                comment={comment}
                replies={repliesByParent[comment._id] || []}
                session={session}
                replyTo={replyTo}
                setReplyTo={setReplyTo}
                onDelete={handleDelete}
                treeId={treeId}
                instantId={instantId}
                onSuccess={fetchComments}
                getInstantLabel={getInstantLabel}
              />
            ))
          ) : (
            <p className="text-center text-gray-500 text-sm py-4">{t("noComments")}</p>
          )}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── COMMENT FORM ──────────────────────────── */

function CommentForm({ treeId, instantId, parentId, onSuccess, onCancel, session, replyToName, instants = [] }) {
  const [text, setText] = useState("");
  const [selectedInstantId, setSelectedInstantId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { t } = useLanguage();

  const isReply = !!parentId;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || !session) return;

    setSubmitting(true);
    try {
      const url = treeId
        ? `/api/trees/${treeId}/comments`
        : `/api/instants/${instantId}/comments`;

      const payload = { text: text.trim() };
      if (isReply) {
        payload.parentId = parentId;
      } else if (selectedInstantId) {
        payload.instantId = selectedInstantId;
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to post");
      setText("");
      setSelectedInstantId("");
      onSuccess();
      if (onCancel) onCancel();
    } catch (error) {
      console.error("Error posting:", error);
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`space-y-2 animate-in slide-in-from-top-2 duration-200 ${isReply ? "ml-12 mt-2" : ""}`}>
      {/* Replying banner */}
      {isReply && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-forest-50 rounded-xl border border-forest-100 text-[9px] font-bold text-forest-700 uppercase tracking-widest">
          <span>{t("replyTo")} {replyToName}</span>
          <button onClick={onCancel} className="text-gray-400 hover:text-red-500 transition-colors">
            {t("cancel")}
          </button>
        </div>
      )}

      {/* Instant selector — top-level only, when instants exist */}
      {!isReply && treeId && instants.length > 0 && (
        <div className="relative">
          <select
            value={selectedInstantId}
            onChange={(e) => setSelectedInstantId(e.target.value)}
            className="w-full px-4 py-2.5 bg-gray-50 border border-forest-100 rounded-xl text-sm text-forest-800 outline-none focus:ring-2 focus:ring-forest-500 transition-all appearance-none cursor-pointer"
          >
            <option value="">{t("generalComment")}</option>
            {instants.map((inst) => (
              <option key={inst._id} value={inst._id}>
                📌 {new Date(inst.createdAt).toLocaleDateString()} — {inst.healthStatus || "N/A"}
                {inst.height ? ` · ${inst.height}cm` : ""}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
        </div>
      )}

      {/* Textarea */}
      <form onSubmit={handleSubmit} className="relative">
        <textarea
          autoFocus={isReply}
          placeholder={isReply ? `${t("replyTo")} ${replyToName}...` : t("addComment")}
          className="w-full bg-gray-50 border border-forest-100 rounded-2xl py-3 pl-4 pr-12 text-sm text-forest-900 placeholder-gray-400 focus:ring-2 focus:ring-forest-500 outline-none transition-all resize-none min-h-[80px]"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="submit"
          disabled={submitting || !text.trim()}
          className="absolute bottom-3 right-3 p-2 bg-forest-600 text-white rounded-xl shadow-md hover:bg-forest-700 transition-all disabled:opacity-50"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}

/* ──────────────────────── TOP-LEVEL COMMENT ──────────────────────── */

function TopLevelComment({ comment, replies, session, replyTo, setReplyTo, onDelete, treeId, instantId, onSuccess, getInstantLabel }) {
  const [showReplies, setShowReplies] = useState(false);

  const canDelete =
    session?.user &&
    (session.user.role === "admin" || session.user.id === comment.user?._id || session.user.id === comment.user);

  const isBeingRepliedTo = replyTo?.id === comment._id;
  const instantLabel = getInstantLabel?.(comment.instant);
  const replyCount = replies.length;
  const { t } = useLanguage();

  return (
    <div>
      {/* Main comment */}
      <div className="flex gap-3 group">
        <div className="h-10 w-10 shrink-0 rounded-full bg-forest-50 border border-forest-100 flex items-center justify-center overflow-hidden">
          {comment.user?.image ? (
            <img src={comment.user.image} alt={comment.user.name} className="w-full h-full object-cover" />
          ) : (
            <UserIcon size={20} className="text-forest-400" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-forest-900">{comment.user?.name}</span>
              <span className="text-[10px] text-gray-400 font-medium">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
              {instantLabel && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-700 text-[9px] font-bold uppercase tracking-wider rounded-full">
                  <Pin size={9} />
                  {instantLabel}
                </span>
              )}
            </div>
            {canDelete && (
              <button
                onClick={() => onDelete(comment._id)}
                className="text-gray-300 hover:text-red-500 transition-all ml-2"
                title={t("deleteComment")}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{comment.text}</p>

          {/* Reply button */}
          {session && (
            <button
              onClick={() => setReplyTo({ id: comment._id, name: comment.user?.name })}
              className={`text-[10px] font-bold uppercase tracking-widest transition-colors mt-1 ${
                isBeingRepliedTo ? "text-forest-400 cursor-default" : "text-forest-600 hover:text-forest-700"
              }`}
            >
              {t("reply")}
            </button>
          )}
        </div>
      </div>

      {/* Reply form */}
      {isBeingRepliedTo && (
        <CommentForm
          treeId={treeId}
          instantId={instantId}
          parentId={comment._id}
          replyToName={comment.user?.name}
          session={session}
          onSuccess={onSuccess}
          onCancel={() => setReplyTo(null)}
        />
      )}

      {/* YouTube-style replies toggle */}
      {replyCount > 0 && (
        <div className="ml-12 mt-2">
          <button
            onClick={() => setShowReplies(!showReplies)}
            className="flex items-center gap-1.5 px-3 py-1.5 -ml-3 rounded-full text-forest-600 hover:bg-forest-50 transition-all text-xs font-bold"
          >
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${showReplies ? "rotate-180" : ""}`}
            />
            {showReplies ? t("hide") : replyCount} {replyCount === 1 ? t("replyCount") : t("repliesCount")}
          </button>

          {showReplies && (
            <div className="mt-2 space-y-3 animate-in slide-in-from-top-2 duration-300">
              {replies.map((reply) => (
                <ReplyComment
                  key={reply._id}
                  comment={reply}
                  session={session}
                  onDelete={onDelete}
                  getInstantLabel={getInstantLabel}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────── REPLY COMMENT ──────────────────────────── */

function ReplyComment({ comment, session, onDelete, getInstantLabel }) {
  const { t } = useLanguage();
  const canDelete =
    session?.user &&
    (session.user.role === "admin" || session.user.id === comment.user?._id || session.user.id === comment.user);

  const instantLabel = getInstantLabel?.(comment.instant);

  return (
    <div className="flex gap-2.5 group py-1">
      <div className="h-7 w-7 shrink-0 rounded-full bg-forest-50 border border-forest-100 flex items-center justify-center overflow-hidden">
        {comment.user?.image ? (
          <img src={comment.user.image} alt={comment.user.name} className="w-full h-full object-cover" />
        ) : (
          <UserIcon size={14} className="text-forest-400" />
        )}
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-forest-900">{comment.user?.name}</span>
            <span className="text-[9px] text-gray-400 font-medium">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
            {instantLabel && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 border border-amber-100 text-amber-700 text-[8px] font-bold uppercase tracking-wider rounded-full">
                <Pin size={8} />
                {instantLabel}
              </span>
            )}
          </div>
          {canDelete && (
            <button
              onClick={() => onDelete(comment._id)}
              className="text-gray-300 hover:text-red-500 transition-all ml-2"
              title={t("deleteComment")}
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">{comment.text}</p>
      </div>
    </div>
  );
}
