// const mongoose = require("mongoose");

// const blogSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//     },
//     content: {
//       type: String,
//       required: true,
//     },
//     author: {
//       type: String,
//       required: true,
//     },
//     images: {
//       type: [String],
//       default: [],
//     },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("Blog", blogSchema);
// models/Blogs.js
const { client } = require("../index");

// Function to get the blogs collection after MongoDB is connected
function getBlogsCollection() {
  if (!client || !client.isConnected?.()) {
    throw new Error("MongoDB client is not connected. Make sure you call connect() first.");
  }
  return client.db("algoverse").collection("blogs");
}

module.exports = getBlogsCollection;

