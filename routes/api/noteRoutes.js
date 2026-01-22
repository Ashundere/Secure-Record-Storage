const router = require('express').Router();
const  Note  = require('../../models/Note');
const { authMiddleware } = require('../../utils/auth');
const mongoose = require('mongoose')
 
// Apply authMiddleware to all routes in this file
router.use(authMiddleware);
 
// GET /api/notes - Get all notes for the logged-in user
// THIS IS THE ROUTE THAT CURRENTLY HAS THE FLAW
router.get('/', authMiddleware, async (req, res) => {
    try {
        // Filter by the user's ID found on req.user._id
        const notes = await Note.find({ user: req.user._id });
        res.json(notes);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});
 
// POST /api/notes - Create a new note
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { title, content } = req.body;

        const newNote = new Note({
            title,
            content,
            user: req.user._id // Associate the note with the logged-in user
        });

        const note = await newNote.save();
        res.json(note);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

 
// PUT /api/notes/:id - Update a note
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        let note = await Note.findById(req.params.id);

        if (!note) return res.status(404).json({ msg: 'Note not found' });

        // Check if the user owns the note
        if (note.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ msg: 'User is not authorized to update this note.' });
        }

        note = await Note.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        res.json(note);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});
 
// DELETE /api/notes/:id - Delete a note
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) return res.status(404).json({ msg: 'Note not found' });

        // Verify ownership
        if (note.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ msg: 'User is not authorized to delete this note.' });
        }

        await note.deleteOne(); // Use deleteOne() for modern Mongoose versions
        res.json({ msg: 'Note removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});
 
module.exports = router;