import express from 'express';
import { getUserPreferences, updateUserPreferences, getLearnedPreferences } from '../services/preferences.js';

const router = express.Router();

router.get('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const preferences = getUserPreferences(userId);
    
    res.json({ preferences });
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: 'Failed to get preferences' });
  }
});

router.put('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const preferences = req.body;
    
    const updated = updateUserPreferences(userId, preferences);
    
    res.json({ 
      success: true,
      preferences: updated 
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

router.get('/:userId/learned', (req, res) => {
  try {
    const { userId } = req.params;
    const learned = getLearnedPreferences(userId);
    
    res.json({ learned });
  } catch (error) {
    console.error('Get learned preferences error:', error);
    res.status(500).json({ error: 'Failed to get learned preferences' });
  }
});

export default router;
