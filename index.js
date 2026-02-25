import fs from "node:fs/promises";
import { resolve } from "node:path";
import express from "express";

const usersFilePath = resolve("./users.json");

const app = express();

app.use(express.json());

// API to get all users
app.get("/user", async (req, res) => {
  try {
    const data = await fs.readFile(usersFilePath, "utf-8");
    const users = JSON.parse(data);
    return res.status(201).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
});

// API to get user by name
app.get("/user/getByName", async (req, res) => {
  try {
    const name = req.query.name;
    const data = await fs.readFile(usersFilePath, "utf-8");
    const users = JSON.parse(data);

    users.forEach((user) => {
      if (user.name === name) {
        return res.status(201).json(user);
      }
    });
    return res.status(404).json({ message: "User name not found." });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
});

// API to filter users by minimum age
app.get("/user/filter", async (req, res) => {
  const minAge = Number(req.query.minAge);
  const data = await fs.readFile(usersFilePath, "utf-8");
  const users = JSON.parse(data);
  let found = users.filter((user) => user.age >= minAge);

  if (!found) {
    return res.status(404).json({ message: "no user found" });
  } else {
    return res.status(200).json({ ...found });
  }
});

// API to get users by id
app.get("/user/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = await fs.readFile(usersFilePath, "utf-8");
    const users = JSON.parse(data);

    const index = users.findIndex((user) => user.id == id);

    if (index >= 0) {
      return res.status(201).json(users[index]);
    } else {
      return res.status(404).json({ message: "user not found" });
    }
  } catch (error) {
    return res.status(500).json({ message: "server error." });
  }
});

// API to add users
app.post("/user", async (req, res) => {
  try {
    let { name, age, email } = req.body;
    const id = Math.floor(Math.random() * 1000);

    if (!name || !age || !email) {
      return res.status(400).json({ message: "invalid data" });
    }

    const data = await fs.readFile(usersFilePath, "utf-8");
    const users = JSON.parse(data);
    let condition = users.some((user) => user.email === email);
    if (condition) {
      return res.status(400).json({ message: "Email already exists." });
    }
    users.push({ id, name, age, email });
    await fs.writeFile(usersFilePath, JSON.stringify(users));
    return res.status(201).json({ message: "User added successfully." });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ message: "server error" });
  }
});

// API to update a user
app.patch("/user/:id", async (req, res) => {
  const { name, age, email } = req.body;
  const id = Number(req.params.id);
  try {
    const data = await fs.readFile(usersFilePath, "utf-8");
    const users = JSON.parse(data);

    let found = false;
    let message = "User ";

    users.forEach((user) => {
      if (user.id === id) {
        if (name) {
          user.name = name;
          message += "name ";
        }
        if (age) {
          user.age = age;
          message += "age ";
        }
        if (email) {
          user.email = email;
          message += "email ";
        }

        message += "updated successfully.";
        found = true;
      }
    });

    if (!found) {
      return res.status(404).json({ message: "User ID not found." });
    } else {
      await fs.writeFile(usersFilePath, JSON.stringify(users));
      return res.status(201).json({ message });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "server error" });
  }
});

// API to delete a user
app.delete("/user/:id", async (req, res) => {
  const id = Number(req.params.id);
  try {
    const data = await fs.readFile(usersFilePath, "utf-8");
    const users = JSON.parse(data);

    if (users.length === 0) {
      return res.status(404).json({ message: "Users not found." });
    }

    const index = users.findIndex((user) => user.id === id);
    if (index === -1) {
      return res.status(404).json({ message: "User ID not found." });
    } else {
      users.splice(index, 1);
      await fs.writeFile(usersFilePath, JSON.stringify(users));
      return res.status(201).json({ message: "User deleted successfully." });
    }
  } catch (error) {
    console.log(error);

    return res.status(500).json({ message: "server error" });
  }
});

app.listen(3000, "0.0.0.0", () => {
  console.log("server is running on port 3000");
});
