const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const postsRoutes = require('./routes/posts');
const commentsRoutes = require('./routes/comments');

const app = express();
app.use(cors());
app.use(bodyParser.json());

initDb().then(()=> console.log('DB initialized')).catch(e=> console.error(e));

app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/comments', commentsRoutes);

// health
app.get('/health', (req,res)=> res.json({ok:true}));

const PORT = process.env.PORT || 4000;
if(require.main === module){
  app.listen(PORT, ()=> console.log('Server started on', PORT));
}

module.exports = app;
