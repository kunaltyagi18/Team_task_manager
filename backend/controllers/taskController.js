const Task = require('../models/Task');
const Project = require('../models/Project');

const getTasks = async (req, res) => {
  try {
    let tasks;

    if (req.user.role === 'admin') {
      tasks = await Task.find({ createdBy: req.user._id })
        .populate('project', 'name')
        .populate('assignedUser', 'name email')
        .sort({ createdAt: -1 });
    } else {
      tasks = await Task.find({ assignedUser: req.user._id })
        .populate('project', 'name')
        .populate('assignedUser', 'name email')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
    }

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? { createdBy: req.user._id } : { assignedUser: req.user._id };
    const tasks = await Task.find(query);

    const today = new Date();

    const stats = {
      total: tasks.length,
      todo: tasks.filter((task) => task.status === 'todo').length,
      inProgress: tasks.filter((task) => task.status === 'in-progress').length,
      completed: tasks.filter((task) => task.status === 'completed').length,
      overdue: tasks.filter((task) => task.dueDate < today && task.status !== 'completed').length
    };

    const recentTasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('project', 'name')
      .populate('assignedUser', 'name email');

    res.status(200).json({ stats, recentTasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project', 'name')
      .populate('assignedUser', 'name email')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const isCreator = task.createdBy._id.toString() === req.user._id.toString();
    const isAssigned = task.assignedUser._id.toString() === req.user._id.toString();

    if (!isCreator && !isAssigned) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, project, assignedUser, priority, dueDate } = req.body;

    if (!title || !project || !assignedUser || !dueDate) {
      return res.status(400).json({ message: 'Title, project, assigned user and due date are required' });
    }

    const projectExists = await Project.findById(project);

    if (!projectExists) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (projectExists.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to create task in this project' });
    }

    const assignedUserAllowed = projectExists.members.some((member) => member.toString() === assignedUser);

    if (!assignedUserAllowed) {
      return res.status(400).json({ message: 'Assigned user must be a member of this project' });
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedUser,
      priority,
      dueDate,
      createdBy: req.user._id
    });

    const populatedTask = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('assignedUser', 'name email');

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role === 'admin') {
      if (task.createdBy.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      })
        .populate('project', 'name')
        .populate('assignedUser', 'name email');

      return res.status(200).json(updatedTask);
    }

    if (req.user.role === 'member') {
      if (task.assignedUser.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      if (!req.body.status) {
        return res.status(403).json({ message: 'Members can only update task status' });
      }

      task.status = req.body.status;
      await task.save();

      const updatedTask = await Task.findById(task._id)
        .populate('project', 'name')
        .populate('assignedUser', 'name email');

      return res.status(200).json(updatedTask);
    }

    return res.status(403).json({ message: 'Invalid role' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await task.deleteOne();
    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getTasks, getDashboardStats, getTask, createTask, updateTask, deleteTask };
