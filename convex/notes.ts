import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const get = query({
  args: { boardId: v.id("boards") },
  handler: async (ctx, args) => {
    const layers = await ctx.db
      .query("notes")
      .withIndex("by_board", (q) => q.eq("boardId", args.boardId))
      .collect();

    return layers;
  },
});

export const insertLayer = mutation({
  args: {
    boardId: v.id("boards"),
    layerData: v.string(),
  },
  handler: async (ctx, args) => {
    const layerId = await ctx.db.insert("notes", args);
    return layerId;
  },
});

export const updateLayer = mutation({
  args: {
    id: v.id("notes"),
    layerData: v.string(),
  },
  handler: async (ctx, args) => {
    const { id, layerData } = args;
    await ctx.db.patch(id, { layerData });
  },
});

export const deleteLayer = mutation({
  args: { id: v.id("notes") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const deleteLayers = mutation({
  args: { ids: v.array(v.id("notes")) },
  handler: async (ctx, args) => {
    for (const id of args.ids) {
      await ctx.db.delete(id);
    }
  },
});
export const updateOrder = mutation({
  args: {
    id: v.id("notes"),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { order: args.order });
  },
});
