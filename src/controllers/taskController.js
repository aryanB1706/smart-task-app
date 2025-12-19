const supabase = require('../config/supabaseClient');
const { classifyTask } = require('../services/aiService');

exports.createTask = async (req, res) => {
  try {
    const { title, description, assigned_to, due_date } = req.body;

    // STEP 1: Run the AI Classification Logic
    const classification = classifyTask(description || "", title);

    // STEP 2: Prepare data for Supabase [cite: 40-56]
    const newTask = {
      title,
      description,
      assigned_to,
      due_date,
      status: 'pending', // default
      // Auto-filled fields
      category: classification.category,
      priority: classification.priority,
      suggested_actions: classification.suggested_actions,
      extracted_entities: classification.extracted_entities,
      created_at: new Date()
    };

    // STEP 3: Save to DB
    const { data, error } = await supabase
      .from('tasks')
      .insert([newTask])
      .select();

    if (error) throw error;

    res.status(201).json({ success: true, task: data[0] });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};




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
      .select('*', { count: 'exact' }); // Count bhi layenge total pages ke liye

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

    // 1. Pehle Purana Data Lao (History ke liye)
    const { data: oldTask, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single();
    
    if (fetchError) throw new Error("Task not found");

    // 2. Task Update karo
    const { data: updatedTask, error: updateError } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    // 3. History Entry Create karo (Audit Log)
    // Sirf tab jab status change ho ya koi major update ho
    if (updates.status && updates.status !== oldTask.status) {
        await supabase.from('task_history').insert([{
            task_id: id,
            action: 'status_changed',
            old_value: { status: oldTask.status },
            new_value: { status: updates.status },
            changed_at: new Date()
        }]);
    } else {
        // General Update Log
         await supabase.from('task_history').insert([{
            task_id: id,
            action: 'updated',
            old_value: oldTask, // Pura purana object
            new_value: updatedTask, // Pura naya object
            changed_at: new Date()
        }]);
    }

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ... (getTaskById aur deleteTask waise hi rahenge) ...
// Lekin getTaskById mein history bhi fetch karni chahiye requirement ke hisab se:

exports.getTaskById = async (req, res) => {
    try {
      // Task aur uski History dono lao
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

      res.json({ ...task, history }); // Task object ke andar history array
    } catch (err) {
      res.status(404).json({ error: "Task not found" });
    }
  };