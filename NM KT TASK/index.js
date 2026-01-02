const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const filePath = path.join(__dirname, 'libraryData.json');

// Middleware to parse JSON
app.use(express.json());

// READ - View All Books (GET)
app.get('/books', (req, res) => {
  try {
    const books = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    res.json({
      success: true,
      total: books.length,
      data: books
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to read data' });
  }
});

// CREATE - Add Single Book (POST)
app.post('/books', (req, res) => {
  try {
    const books = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const newBook = {
      ...req.body,
      id: Date.now() // Auto ID
    };
    books.push(newBook);
    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));
    res.json({ success: true, message: 'Book added', data: newBook });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to add book' });
  }
});

// CREATE - Add Many Books (POST)
app.post('/books/bulk', (req, res) => {
  try {
    const books = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const newBooks = req.body.books || [];
    newBooks.forEach(book => {
      book.id = Date.now() + Math.random(); // Unique ID
      books.push(book);
    });
    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));
    res.json({ success: true, message: `${newBooks.length} books added`, count: newBooks.length });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to add books' });
  }
});

// DELETE - Delete Book by Title (DELETE)
app.delete('/books/:title', (req, res) => {
  try {
    const books = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const title = req.params.title;
    const initialCount = books.length;
    const filteredBooks = books.filter(book => book.title !== title);
    
    fs.writeFileSync(filePath, JSON.stringify(filteredBooks, null, 2));
    res.json({ 
      success: true, 
      message: 'Book deleted', 
      deletedCount: initialCount - filteredBooks.length 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete book' });
  }
});

// UPDATE - Update Book by Title (PUT)
app.put('/books/:title', (req, res) => {
  try {
    const books = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const title = req.params.title;
    const book = books.find(b => b.title === title);
    
    if (book) {
      Object.assign(book, req.body);
      fs.writeFileSync(filePath, JSON.stringify(books, null, 2));
      res.json({ success: true, message: 'Book updated', data: book });
    } else {
      res.status(404).json({ success: false, message: 'Book not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update book' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Library API running at http://localhost:${PORT}`);
  console.log('📋 Endpoints:');
  console.log('  GET    http://localhost:3000/books');
  console.log('  POST   http://localhost:3000/books');
  console.log('  POST   http://localhost:3000/books/bulk');
  console.log('  PUT    http://localhost:3000/books/{title}');
  console.log('  DELETE http://localhost:3000/books/{title}');
});
