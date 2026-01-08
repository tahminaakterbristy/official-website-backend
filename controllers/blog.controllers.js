const Blogs = require("../models/Blogs");
const { ObjectId } = require("mongodb");

//  Add blog
exports.addBlog = async (req, res) => {
  try {
    const imagePaths = req.files.map(
      (file) => `/uploads/blogs/${file.filename}`
    );

    const blog = new Blogs({
      title: req.body.title,
      content: req.body.content,
      author: req.body.author,
      images: imagePaths,
      createdAt: new Date(),
    });

    await blog.save();
    res.status(201).send(blog);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

//  Get all blogs
exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blogs.find().sort({ createdAt: -1 });
    res.send(blogs);
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).send({ message: "Failed to fetch blogs" });
  }
};


//  Get single blog
exports.getSingleBlog = async (req, res) => {
  try {
    const blog = await Blogs.findById(req.params.id);
    if (!blog) return res.status(404).send({ message: "Blog not found" });
    res.send(blog);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

// Update blog
exports.updateBlog = async (req, res) => {
  try {
    const result = await Blogs.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.send(result);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};

//  Delete blog
exports.deleteBlog = async (req, res) => {
  try {
    await Blogs.findByIdAndDelete(req.params.id);
    res.send({ success: true });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
};
