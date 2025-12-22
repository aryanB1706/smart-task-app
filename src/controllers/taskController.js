const supabase = require('../config/supabaseClient');
// Make sure path sahi ho
const { classifyTask } = require('../services/aiService'); 

// src/controllers/taskController.js

// 1. UPDATE EXISTING CREATE TASK
exports.createTask = async (req, res) => {
  try {
    // category aur priority bhi extract karo body se
    const { title, description, assigned_to, due_date, category, priority } = req.body;

    let finalCategory = category;
    let finalPriority = priority;

    // Agar User ne Category/Priority nahi bheji, tabhi AI run karo
    if (!finalCategory || !finalPriority) {
        const textToAnalyze = `${title} ${description || ""}`;
        const classification = await classifyTask(textToAnalyze);
        finalCategory = classification.category || 'General';
        finalPriority = classification.priority || 'Medium';
    }

    const newTask = {
      title,
      description,
      assigned_to,
      due_date,
      status: 'pending',
      category: finalCategory, // User value or AI value
      priority: finalPriority, // User value or AI value
      created_at: new Date()
    };

    const { data, error } = await supabase
      .from('tasks')
      .insert([newTask])
      .select();

    if (error) throw error;
    res.status(201).json({ success: true, task: data[0] });

  } catch (err) {
    console.error("Task Creation Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// 2. ADD NEW PREVIEW FUNCTION (Last me add kar dena)
exports.previewTask = async (req, res) => {
  try {
    const { title, description } = req.body;
    const textToAnalyze = `${title} ${description || ""}`;
    
    // Sirf classify karo, save mat karo
    const classification = await classifyTask(textToAnalyze);
    
    res.json({
        category: classification.category || 'General',
        priority: classification.priority || 'Medium'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// --- BAKI FUNCTIONS SAME RAHENGE (No Change Needed) ---

// 4. DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllTasks = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, priority, status } = req.query;
    
    // Pagination Logic
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    let query = supabase
      .from('tasks')
      .select('*', { count: 'exact' });

    // Filters
    if (category) query = query.eq('category', category);
    if (priority) query = query.eq('priority', priority);
    if (status) query = query.eq('status', status);

    // Sorting & Pagination
    query = query.order('created_at', { ascending: false })
                 .range(start, end);

    const { data, count, error } = await query;
    if (error) throw error;

    res.json({
      tasks: data,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { data: oldTask, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single();
    
    if (fetchError) throw new Error("Task not found");

    const { data: updatedTask, error: updateError } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    // History Entry Logic (Same as before)
    if (updates.status && updates.status !== oldTask.status) {
        await supabase.from('task_history').insert([{
            task_id: id,
            action: 'status_changed',
            old_value: { status: oldTask.status },
            new_value: { status: updates.status },
            changed_at: new Date()
        }]);
    } else {
         await supabase.from('task_history').insert([{
            task_id: id,
            action: 'updated',
            old_value: oldTask,
            new_value: updatedTask,
            changed_at: new Date()
        }]);
    }

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTaskById = async (req, res) => {
    try {
      const { data: task, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', req.params.id)
        .single();
  
      if (error) throw error;

      const { data: history } = await supabase
        .from('task_history')
        .select('*')
        .eq('task_id', req.params.id)
        .order('changed_at', { ascending: false });

      res.json({ ...task, history });
    } catch (err) {
      res.status(404).json({ error: "Task not found" });
    }
  };