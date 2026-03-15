import supabase from '../config/supabaseClient.js';

// GET /api/account/balance
export const getBalance = async (req, res) => {
  const userId = req.user.id;

  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, balance')
      .eq('id', userId)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ balance: user.balance, user });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/account/statement
export const getStatement = async (req, res) => {
  const userId = req.user.id;

  try {
    // Fetch all transactions for this user (as sender or receiver)
    const { data: transactions, error } = await supabase
      .from('transactions')
      .select(`
        id,
        sender_id,
        receiver_id,
        amount,
        transaction_type,
        balance_after,
        created_at,
        sender:sender_id ( name, email ),
        receiver:receiver_id ( name, email )
      `)
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Statement error:', error);
      return res.status(500).json({ message: 'Failed to fetch statement', error: error.message });
    }

    // Filter to only user's perspective entries
    const userTransactions = transactions.filter((t) => {
      if (t.transaction_type === 'debit' && t.sender_id === userId) return true;
      if (t.transaction_type === 'credit' && t.receiver_id === userId) return true;
      return false;
    });

    return res.status(200).json({ transactions: userTransactions });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/account/transfer
export const transferMoney = async (req, res) => {
  const senderId = req.user.id;
  const { receiverId, amount } = req.body;

  if (!receiverId || !amount || amount <= 0) {
    return res.status(400).json({ message: 'Receiver ID and a valid amount are required' });
  }

  if (senderId === receiverId) {
    return res.status(400).json({ message: 'Cannot transfer money to yourself' });
  }

  try {
    // Get sender details
    const { data: sender, error: senderError } = await supabase
      .from('users')
      .select('id, name, balance')
      .eq('id', senderId)
      .single();

    if (senderError || !sender) {
      return res.status(404).json({ message: 'Sender not found' });
    }

    if (sender.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Get receiver details
    const { data: receiver, error: receiverError } = await supabase
      .from('users')
      .select('id, name, balance')
      .eq('id', receiverId)
      .single();

    if (receiverError || !receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    const newSenderBalance = parseFloat(sender.balance) - parseFloat(amount);
    const newReceiverBalance = parseFloat(receiver.balance) + parseFloat(amount);

    // Deduct from sender
    const { error: senderUpdateError } = await supabase
      .from('users')
      .update({ balance: newSenderBalance })
      .eq('id', senderId);

    if (senderUpdateError) {
      return res.status(500).json({ message: 'Failed to update sender balance' });
    }

    // Add to receiver
    const { error: receiverUpdateError } = await supabase
      .from('users')
      .update({ balance: newReceiverBalance })
      .eq('id', receiverId);

    if (receiverUpdateError) {
      // Rollback sender
      await supabase.from('users').update({ balance: sender.balance }).eq('id', senderId);
      return res.status(500).json({ message: 'Failed to update receiver balance' });
    }

    // Insert DEBIT transaction entry for sender
    const { error: debitError } = await supabase.from('transactions').insert([
      {
        sender_id: senderId,
        receiver_id: receiverId,
        amount: parseFloat(amount),
        transaction_type: 'debit',
        balance_after: newSenderBalance,
      },
    ]);

    // Insert CREDIT transaction entry for receiver
    const { error: creditError } = await supabase.from('transactions').insert([
      {
        sender_id: senderId,
        receiver_id: receiverId,
        amount: parseFloat(amount),
        transaction_type: 'credit',
        balance_after: newReceiverBalance,
      },
    ]);

    if (debitError || creditError) {
      console.error('Transaction insert errors:', debitError, creditError);
    }

    return res.status(200).json({
      message: `Successfully transferred ₹${amount} to ${receiver.name}`,
      newBalance: newSenderBalance,
    });
  } catch (err) {
    console.error('Transfer exception:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/users - list all users except current user (for sending money)
export const getAllUsers = async (req, res) => {
  const userId = req.user.id;

  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, name, email')
      .neq('id', userId)
      .order('name', { ascending: true });

    if (error) {
      return res.status(500).json({ message: 'Failed to fetch users', error: error.message });
    }

    return res.status(200).json({ users });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
};
