import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const board = await ctx.db.insert("boards", {
      title: args.title,
      userId,
    });

    return board;
  },
});

export const get = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const boards = await ctx.db
      .query("boards")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return boards;
  },
});

export const getById = query({
  args: { boardId: v.id("boards") },
  handler: async (ctx, args) => {
    const board = await ctx.db.get(args.boardId);

    if (!board) {
      throw new Error("Not found");
    }

    return board;
  },
});

export const remove = mutation({
  args: { id: v.id("boards") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingBoard = await ctx.db.get(args.id);

    if (!existingBoard) {
      throw new Error("Not found");
    }

    if (existingBoard.userId !== userId) {
      throw new Error("Unauthorized");
    }

    // Delete all notes in the board
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_board", (q) => q.eq("boardId", args.id))
      .collect();

    for (const note of notes) {
      await ctx.db.delete(note._id);
    }

    const board = await ctx.db.delete(args.id);

    return board;
  },
});
