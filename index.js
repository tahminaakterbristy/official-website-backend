const express = require('express');

const cors = require('cors');
const app = express();
const jwt = require('jsonwebtoken');
const router = express.Router();

const { ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;
require("dotenv").config();

const { MongoClient, ServerApiVersion } = require('mongodb');
const Project = require('./models/Project');
const uploadProject = require('./models/uploadProjects');










app.use(cors());
app.use(express.json());
app.use(router);
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
const blogRoutes = require("./routes/blogs");
app.use("/api", blogRoutes);





const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nb7zkyq.mongodb.net/?retryWrites=true&w=majority&authSource=admin`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


// collections
//  const BlogsCollection = client.db('algoverse').collection('blogs');
//  const AddBlogs = client.db('algoverse').collection('addblog');
 const AddProjects = client.db('algoverse').collection('addProjects');
  const usersCollection = client.db('algoverse').collection('users');
  const Blogs = client.db('algoverse').collection("blogs");



// JWT create route
app.post("/jwt", async (req, res) => {
  const user = req.body;
  const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "2h" });
  res.send({ token });
});
// Middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).send("Unauthorized");

  const token = authHeader.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).send("Forbidden");
    req.user = decoded;
    next();
  });
};


const verifyAdmin = async (req, res, next) => {
  const email = req.user.email; 

  const user = await usersCollection.findOne({ email: email });

  if (user?.role !== "admin") {
    return res.status(403).send({ message: "Forbidden: You are not an admin" });
  }

  next();
};


// Get all users
app.get("/users", async (req, res) => {
  const users = await usersCollection.find().toArray();
  res.send(users);
});
// admin check
app.get("/users/admin/:email", verifyToken,  async (req, res) => {
  const email = req.params.email;

  const user = await usersCollection.findOne({ email: email });
  const isAdmin = user?.role === "admin";

  res.send({ isAdmin }); 
})
app.post("/users", async (req, res) => {
  const user = req.body;
  const existingUser = await usersCollection.findOne({ email: user.email });

  if (existingUser) {
    return res.send({ message: "User already exists" });
  }

  const result = await usersCollection.insertOne(user);
  res.send(result);
});
// update user as admin
app.patch("/users/admin/:id", async (req, res) => {
  const id = req.params.id;
  const filter = { _id: new ObjectId(id) };
  const updateDoc = {
    $set: {
      role: "admin",
    },
  };
  const result = await usersCollection.updateOne(filter, updateDoc);
  res.send(result);
});
// remove user from admin role
app.patch("/users/remove-admin/:id", async (req, res) => {
  const id = req.params.id;
  const filter = { _id: new ObjectId(id) };
  const updateDoc = {
    $set: { role: "user" },  
  };
  const result = await usersCollection.updateOne(filter, updateDoc);
  res.send(result);
});


// admin can't remove own role
app.patch("/users/remove-admin/:id", verifyToken, verifyAdmin, async (req, res) => {
  const adminEmail = req.user.email;
  const id = req.params.id;
  const userToRemove = await usersCollection.findOne({ _id: new ObjectId(id) });

  if (userToRemove?.email === adminEmail) {
    return res.status(403).send({ message: "You cannot remove your own admin access." });
  }

  const result = await usersCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { role: "user" } }
  );
  res.send(result);
});
// delete user
app.delete('/users/:id', async (req, res) => {
  const userId = req.params.id;

  try {
    const result = await usersCollection.deleteOne({ _id: new ObjectId(userId) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});




// blog related operation
app.post(
  "/blogs",
  uploadProject.array("images", 8),
  async (req, res) => {
    try {
     const { title, content, author } = req.body;

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No images uploaded" });
      }

      const imageUrls = req.files.map(
        (file) => `/uploads/projects/${file.filename}`
      );

     
      const result = await Blogs.insertOne({
  title,
  content,
  author,
  images: imageUrls,
  createdAt: new Date(),
});

      res.status(201).json({
        success: true,
        insertedId: result.insertedId,
      });
    } catch (error) {
      console.error("ADD PROJECT ERROR 👉", error);
      res.status(500).json({ message: error.message });
    }
  }
);



router.post(
  "/addProjects",
  uploadProject.array("images", 8),
  async (req, res) => {
    try {
      const { name, title } = req.body;

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No images uploaded" });
      }

      const imageUrls = req.files.map(
        (file) => `/uploads/projects/${file.filename}`
      );

      // 🔥 DB INSERT (THIS WAS MISSING)
      const result = await AddProjects.insertOne({
        name,
        title,
        images: imageUrls,
        createdAt: new Date(),
      });

      res.status(201).json({
        success: true,
        insertedId: result.insertedId,
      });
    } catch (error) {
      console.error("ADD PROJECT ERROR 👉", error);
      res.status(500).json({ message: error.message });
    }
  }
);
// get a project

router.get("/addProjects", async (req, res) => {
  try {
    const projects = await AddProjects
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});




// get a project by single id
      app.get("/addProjects/:id", async (req, res) => {
      try {
        const { id } = req.params;
        console.log(id);
        const project = await AddProjects.findOne({ _id: id });
        console.log(project);

        if (!project) {
          return res.status(404).json({ message: "Project not found" });
        }
        res.json(project);
      } catch (error) {
        console.error("Error fetching Project:", error);
        res.status(500).json({ message: "Server error" });
      }
    });

 // delete a project
app.delete('/addProjects/:id', async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ success: false, message: 'Invalid project ID' });
  }

  try {
    const result = await AddProjects.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).send({ success: true, message: 'Project deleted successfully' });
    } else {
      res.status(404).send({ success: false, message: 'Project not found' });
    }
  } catch (error) {
    console.error('Error deleting Project:', error);
    res.status(500).send({ success: false, message: 'Error deleting Project', error });
  }
});   


// update a project
app.put('/addProjects/:id', async (req, res) => {
  const id = req.params.id;
  const updatedProject = req.body;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ success: false, message: 'Invalid project ID' });
  }

  try {
    const result = await AddProjects.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...updatedProject
        }
      }
    );

    if (result.matchedCount > 0) {
      res.send({
        success: true,
        message: 'Project updated successfully'
      });
    } else {
      res.status(404).send({
        success: false,
        message: 'Project not found'
      });
    }
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).send({
      success: false,
      message: 'Server error'
    });
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);




app.get('/', (req,res) =>{
    res.send('server is running')
})
app.listen(port,() => {
    console.log(`Our server is running ${port}`);

})