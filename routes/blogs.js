const express = require("express");
const router = express.Router();

const uploadBlog = require("../middlewares/uploadBlog");
const {
  addBlog,
  getBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blog.controllers");

router.post("/addblog", uploadBlog.array("images", 5), addBlog);
router.get("/blogs", getBlogs);
router.get("/blogs/:id", getSingleBlog);
router.put("/blogs/:id", updateBlog);
router.delete("/blogs/:id", deleteBlog);


module.exports = router;
