import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  documents: defineTable({
    title: v.string(),
    userId: v.string(),
    isArchived: v.boolean(),
    parentDocument: v.optional(v.id("documents")),
    content: v.optional(v.string()),
    coverImage: v.optional(v.string()),
    icon: v.optional(v.string()),
    isPublished: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_user_parent", ["userId", "parentDocument"]),
  drawings: defineTable({
    title: v.string(),
    userId: v.string(),
    content: v.string(), // JSON stringified scene data
    orgId: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_org", ["orgId"]),
  boards: defineTable({
    title: v.string(),
    userId: v.string(),
    orgId: v.optional(v.string()),
    authorId: v.optional(v.string()),
    authorName: v.optional(v.string()),
    createdAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_org", ["orgId"]),
  notes: defineTable({
    boardId: v.id("boards"),
    layerData: v.optional(v.string()), // JSON stringified Layer object (new format)
    // Old format fields (for backward compatibility)
    type: v.optional(v.string()),
    x: v.optional(v.number()),
    y: v.optional(v.number()),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    text: v.optional(v.string()),
    color: v.optional(v.string()),
    order: v.optional(v.number()),
  })
    .index("by_board", ["boardId"]),
});
