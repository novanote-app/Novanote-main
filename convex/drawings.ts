import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";


export const create = mutation({
  args: {
    title: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const drawing = await ctx.db.insert("drawings", {
      title: args.title,
      userId,
      content: args.content,
    });

    return drawing;
  },
});

export const get = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const drawings = await ctx.db
      .query("drawings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return drawings;
  },
});

export const getById = query({
  args: { drawingId: v.id("drawings") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    const drawing = await ctx.db.get(args.drawingId);

    if (!drawing) {
      throw new Error("Not found");
    }



    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    if (drawing.userId !== userId) {
      throw new Error("Unauthorized");
    }

    return drawing;
  },
});

export const update = mutation({
  args: {
    id: v.id("drawings"),
    title: v.optional(v.string()),
    content: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const { id, ...rest } = args;

    const existingDrawing = await ctx.db.get(args.id);

    if (!existingDrawing) {
      throw new Error("Not found");
    }

    if (existingDrawing.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const drawing = await ctx.db.patch(args.id, {
      ...rest,
    });

    return drawing;
  },
});

export const remove = mutation({
  args: { id: v.id("drawings") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject;

    const existingDrawing = await ctx.db.get(args.id);

    if (!existingDrawing) {
      throw new Error("Not found");
    }

    if (existingDrawing.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const drawing = await ctx.db.delete(args.id);

    return drawing;
  },
});
