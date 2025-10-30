const express = require('express');
const Post = require('../models/post');

const router = express.Router();

// home page
router.get('/', async (req, res) => {
  try {
    const locals = {
      title: 'NodeJs Blog',
      description: 'Simple blog created with nodeJs, express and mongoDB',
    };

    let perPage = 10;
    let page = parseInt(req.query.page, 10) || 1;

    // Ensure page is a positive integer
    if (page < 1) page = 1;

    // Fetch the data for the current page
    const data = await Post.aggregate([{ $sort: { createdAt: -1 } }])
      .skip(perPage * (page - 1))
      .limit(perPage)
      .exec();

    // Count the total number of documents
    const count = await Post.countDocuments();

    // Calculate pagination info
    const nextPage = page + 1;
    const hasNextPage = nextPage <= Math.ceil(count / perPage);

    // Render the view
    res.render('index', {
      locals,
      data,
      current: page,
      nextPage: hasNextPage ? nextPage : null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// Post Page
router.get('/post/:id', async (req, res) => {
  try {
    let slug = req.params.id;

    // Fetch the data
    const data = await Post.findById(slug);

    const locals = {
      title: data.title,
      description: 'Simple blog created with nodeJs, express and mongoDB',
    };
    // Render the view
    res.render('post', {
      locals,
      data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

//search
router.post('/search', async (req, res) => {
  const locals = {
    title: 'Search',
    description: 'Simple blog created with nodeJs, express and mongoDB',
  };
  try {
    let searchTerm = req.body.searchTerm;

    let searchNoSpecialChar = searchTerm.replace(/[^a-zA-Z0-9]/g, '');

    const data = await Post.find({
      $or: [
        { title: { $regex: new RegExp(searchNoSpecialChar, 'i') } },
        { body: { $regex: new RegExp(searchNoSpecialChar, 'i') } },
      ],
    });
    // console.log(searchTerm);

    // Render the view
    res.render('search', {
      locals,
      data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

// about page
router.route('/about').get((req, res) => {
  res.render('about');
});

// contact page
router.route('/contact').get((req, res) => {
  res.render('contact');
});

/*
function insertPostData() {
  Post.insertMany([
    {
      title: 'Building APIs with Node.js',
      body: 'Learn how to use Node.js to build RESTful APIs using frameworks like Express.js',
    },
    {
      title: 'Deployment of Node.js applications',
      body: 'Understand the different ways to deploy your Node.js applications, including on-premises, cloud, and container environments...',
    },
    {
      title: 'Authentication and Authorization in Node.js',
      body: 'Learn how to add authentication and authorization to your Node.js web applications using Passport.js or other authentication libraries.',
    },
    {
      title: 'Understand how to work with MongoDB and Mongoose',
      body: 'Understand how to work with MongoDB and Mongoose, an Object Data Modeling (ODM) library, in Node.js applications.',
    },
    {
      title: 'build real-time, event-driven applications in Node.js',
      body: 'Socket.io: Learn how to use Socket.io to build real-time, event-driven applications in Node.js.',
    },
    {
      title: 'Discover how to use Express.js',
      body: 'Discover how to use Express.js, a popular Node.js web framework, to build web applications.',
    },
    {
      title: 'Asynchronous Programming with Node.js',
      body: 'Asynchronous Programming with Node.js: Explore the asynchronous nature of Node.js and how it allows for non-blocking I/O operations.',
    },
    {
      title: 'Learn the basics of Node.js and its architecture',
      body: 'Learn the basics of Node.js and its architecture, how it works, and why it is popular among developers.',
    },
    {
      title: 'NodeJs Limiting Network Traffic',
      body: 'Learn how to limit netowrk traffic.',
    },
    {
      title: 'Learn Morgan - HTTP Request logger for NodeJs',
      body: 'Learn Morgan.',
    },
  ]);
}
insertPostData();
*/

module.exports = router;
