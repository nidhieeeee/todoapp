const Task = require('../model/task');
const mongoose = require('mongoose');

// Create a new task
exports.createTask = async (req, res) => {
	try {
		// require authentication middleware to set req.user
		if (!req.user || !req.user._id) return res.status(401).json({ message: 'Authentication required' });

		const { title, description, startDate, endDate, isCompleted } = req.body || {};

		if (!title || String(title).trim() === '') {
			return res.status(400).json({ message: 'title is required' });
		}

		const task = new Task({
			title: String(title).trim(),
			description: description ? String(description) : '',
			isCompleted: Boolean(isCompleted),
			createdBy: req.user._id,
		});

		// optional dates
		if (startDate) {
			const s = new Date(startDate);
			if (isNaN(s)) return res.status(400).json({ message: 'invalid startDate' });
			task.startDate = s;
		}
		if (endDate) {
			const e = new Date(endDate);
			if (isNaN(e)) return res.status(400).json({ message: 'invalid endDate' });
			task.endDate = e;
		}

		await task.save();
		return res.status(201).json({ message: 'task created', task });
	} catch (err) {
		console.error('createTask error', err);
		return res.status(500).json({ message: 'internal server error' });
	}
};

// Get tasks for authenticated user, with optional date filters
// Query params: startDate, endDate
exports.getTasks = async (req, res) => {
	try {
		if (!req.user || !req.user._id) return res.status(401).json({ message: 'Authentication required' });

		const { startDate, endDate } = req.query || {};

		const filter = { createdBy: req.user._id };

		// Build date filters if provided
		if (startDate && endDate) {
			const s = new Date(startDate);
			const e = new Date(endDate);
			if (isNaN(s) || isNaN(e)) return res.status(400).json({ message: 'invalid startDate or endDate' });
			// find tasks where startDate >= s AND endDate <= e
			filter.startDate = { $gte: s };
			filter.endDate = { $lte: e };
		} else if (startDate) {
			const s = new Date(startDate);
			if (isNaN(s)) return res.status(400).json({ message: 'invalid startDate' });
			filter.startDate = { $gte: s };
		} else if (endDate) {
			const e = new Date(endDate);
			if (isNaN(e)) return res.status(400).json({ message: 'invalid endDate' });
			filter.endDate = { $lte: e };
		}

		const tasks = await Task.find(filter).populate('createdBy', 'name email').sort({ startDate: 1, createdAt: -1 });
		return res.status(200).json({ tasks });
	} catch (err) {
		console.error('getTasks error', err);
		return res.status(500).json({ message: 'internal server error' });
	}
};

// Get a single task by id (must belong to authenticated user)
exports.getTaskById = async (req, res) => {
	try {
		if (!req.user || !req.user._id) return res.status(401).json({ message: 'Authentication required' });

		const { id } = req.params || {};
		if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'invalid task id' });

		const task = await Task.findById(id);
		if (!task) return res.status(404).json({ message: 'task not found' });

		if (String(task.createdBy) !== String(req.user._id)) {
			return res.status(403).json({ message: 'forbidden' });
		}

		return res.status(200).json({ task });
	} catch (err) {
		console.error('getTaskById error', err);
		return res.status(500).json({ message: 'internal server error' });
	}
};

// Update a task (only owner)
exports.updateTask = async (req, res) => {
	try {
		if (!req.user || !req.user._id) return res.status(401).json({ message: 'Authentication required' });

		const { id } = req.params || {};
		if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'invalid task id' });

		const task = await Task.findById(id);
		if (!task) return res.status(404).json({ message: 'task not found' });

		if (String(task.createdBy) !== String(req.user._id)) {
			return res.status(403).json({ message: 'forbidden' });
		}

		const { title, description, startDate, endDate, isCompleted } = req.body || {};

		if (title !== undefined) {
			if (!title || String(title).trim() === '') return res.status(400).json({ message: 'title cannot be empty' });
			task.title = String(title).trim();
		}
		if (description !== undefined) task.description = String(description);
		if (isCompleted !== undefined) task.isCompleted = Boolean(isCompleted);

		if (startDate !== undefined) {
			if (startDate === null || startDate === '') {
				task.startDate = undefined;
			} else {
				const s = new Date(startDate);
				if (isNaN(s)) return res.status(400).json({ message: 'invalid startDate' });
				task.startDate = s;
			}
		}

		if (endDate !== undefined) {
			if (endDate === null || endDate === '') {
				task.endDate = undefined;
			} else {
				const e = new Date(endDate);
				if (isNaN(e)) return res.status(400).json({ message: 'invalid endDate' });
				task.endDate = e;
			}
		}

		await task.save();
		return res.status(200).json({ message: 'task updated', task });
	} catch (err) {
		console.error('updateTask error', err);
		return res.status(500).json({ message: 'internal server error' });
	}
};

// Delete a task (only owner)
exports.deleteTask = async (req, res) => {
	try {
		if (!req.user || !req.user._id) return res.status(401).json({ message: 'Authentication required' });

		const { id } = req.params || {};
		if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'invalid task id' });

		const task = await Task.findById(id);
		if (!task) return res.status(404).json({ message: 'task not found' });

		if (String(task.createdBy) !== String(req.user._id)) {
			return res.status(403).json({ message: 'forbidden' });
		}

		await Task.deleteOne({ _id: id });
		return res.status(200).json({ message: 'task deleted' });
	} catch (err) {
		console.error('deleteTask error', err);
		return res.status(500).json({ message: 'internal server error' });
	}
};

