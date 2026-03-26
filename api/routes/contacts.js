const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const auth = require('../middleware/auth');

/**
 * @route   GET /api/contacts
 * @desc    Get all contacts for the authenticated user
 * @query   ?search=john  (optional search filter)
 * @access  Private
 */
router.get('/', auth, async (req, res) => {
  try {
    const { search } = req.query;
    
    // Build query: always filter by userId for security
    let query = { userId: req.user.id };

    // If search query exists, add text search across name, email, phone
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i'); // Case-insensitive regex
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex }
      ];
    }

    const contacts = await Contact.find(query).sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    console.error('Get contacts error:', err.message);
    res.status(500).json({ msg: 'Failed to fetch contacts' });
  }
});

/**
 * @route   POST /api/contacts
 * @desc    Create a new contact
 * @access  Private
 */
router.post('/', auth, async (req, res) => {
  const { name, email, phone, address } = req.body;

  // Validate required fields
  if (!name || !name.trim()) {
    return res.status(400).json({ msg: 'Contact name is required' });
  }

  try {
    const contact = await Contact.create({
      name: name.trim(),
      email: email?.trim() || '',
      phone: phone?.trim() || '',
      address: address?.trim() || '',
      userId: req.user.id
    });

    res.status(201).json(contact);
  } catch (err) {
    console.error('Create contact error:', err.message);
    res.status(500).json({ msg: 'Failed to create contact' });
  }
});

/**
 * @route   PUT /api/contacts/:id
 * @desc    Update an existing contact
 * @access  Private
 */
router.put('/:id', auth, async (req, res) => {
  const { name, email, phone, address } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ msg: 'Contact name is required' });
  }

  try {
    // Find contact and verify ownership in one step
    let contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({ msg: 'Contact not found' });
    }
    if (contact.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to edit this contact' });
    }

    // Update contact fields
    contact = await Contact.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: name.trim(),
          email: email?.trim() || '',
          phone: phone?.trim() || '',
          address: address?.trim() || ''
        }
      },
      { new: true, runValidators: true }
    );

    res.json(contact);
  } catch (err) {
    console.error('Update contact error:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ msg: 'Invalid contact ID' });
    }
    res.status(500).json({ msg: 'Failed to update contact' });
  }
});

/**
 * @route   DELETE /api/contacts/:id
 * @desc    Delete a contact
 * @access  Private
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ msg: 'Contact not found' });
    }
    if (contact.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized to delete this contact' });
    }

    await Contact.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Contact removed successfully' });
  } catch (err) {
    console.error('Delete contact error:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(400).json({ msg: 'Invalid contact ID' });
    }
    res.status(500).json({ msg: 'Failed to delete contact' });
  }
});

module.exports = router;
