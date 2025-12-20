const supabase = require('../config/supabaseClient');
// Make sure path sahi ho
const { classifyTask } = require('../services/aiService'); 

exports.createTask = async (req, res) => {
  try {
    const { title, description, assigned_to, due_date } = req.body;

    // 🔴 CHANGE IS HERE: "await" lagaya hai kyunki Gemini API time leti hai
    // Hum Title aur Description dono bhej rahe hain taaki AI better samjhe
    const textToAnalyze = `${title} ${description || ""}`;
    
    // AI se pucho (Wait karega jab tak jawab na aaye)
    const classification = await classifyTask(textToAnalyze);

    // STEP 2: Prepare data for Supabase
    const newTask = {
      title,
      description,
      assigned_to,
      due_date,
      status: 'pending', // default
      
      // Auto-filled fields from Gemini AI Response
      category: classification.category || 'General',
      priority: classification.priority || 'Medium',
      suggested_actions: classification.suggested_actions || [],
      
      // Note: Gemini wale code me humne entities nahi mangi thi, 
      // isliye empty object bhej rahe taaki error na aaye
      extracted_entities: classification.extracted_entities || {}, 
      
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
    console.error("Task Creation Error:", err); // Error log karana zaruri hai
    res.status(500).json({ success: false, error: err.message });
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