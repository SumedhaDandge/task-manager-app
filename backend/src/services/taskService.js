import Task from "../models/Task.js";

// GET TASKS
export const getTasks = async (userId, options = {}) => {
  const { page = 1, limit = 10, search = "" } = options;
  const skip = (page - 1) * limit;

  const query = { userId };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const tasks = await Task.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Task.countDocuments(query);

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

// CREATE TASK
export const createTask = async (userId, data) => {
  if (!data.title) throw new Error("Title is required");

  return await Task.create({ ...data, userId });
};

// UPDATE TASK
export const updateTask = async (id, userId, data) => {
  return await Task.findOneAndUpdate(
    { _id: id, userId },
    data,
    { new: true }
  );
};

// DELETE TASK
export const deleteTask = async (id, userId) => {
  return await Task.findOneAndDelete({ _id: id, userId });
};