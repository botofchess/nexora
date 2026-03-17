// ============================================================
// NEXORA — DATA / STATE LAYER
// ============================================================

const { useState, useEffect, useRef, useCallback, createContext, useContext } = React;

// ===== APP CONTEXT =====
const AppContext = createContext(null);

// ===== AVATAR COLOR PALETTE =====
const AVATAR_COLORS = [
  'linear-gradient(135deg,#7c5cfc,#5b8af0)',
  'linear-gradient(135deg,#fc5c9c,#ff8c5c)',
  'linear-gradient(135deg,#2ffcb1,#5b8af0)',
  'linear-gradient(135deg,#f5c842,#fc5c9c)',
  'linear-gradient(135deg,#38bdf8,#7c3aed)',
  'linear-gradient(135deg,#fb923c,#f43f5e)',
  'linear-gradient(135deg,#a3e635,#2ffcb1)',
  'linear-gradient(135deg,#c084fc,#38bdf8)',
];
const avatarColor = (str) => AVATAR_COLORS[(str || '').split('').reduce((a,c)=>a+c.charCodeAt(0),0) % AVATAR_COLORS.length];
const initials = (name='') => name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);

// ===== FAKE USERS DB =====
const SEED_USERS = [
  { id:'u1', username:'ava_cosmos', displayName:'Ava Cosmos', email:'ava@nexora.app', bio:'Dreaming in pixels 🌌', status:'Hey there! I am using Nexora.', avatar:null, online:true, lastSeen:'now', theme:'midnight', privacy:{messages:'everyone',lastSeen:'everyone',photo:'everyone'}, blocked:[] },
  { id:'u2', username:'leon_sage', displayName:'Leon Sage', email:'leon@nexora.app', bio:'Builder of worlds ⚡', status:'Busy building things', avatar:null, online:true, lastSeen:'now', theme:'midnight', privacy:{messages:'everyone',lastSeen:'everyone',photo:'everyone'}, blocked:[] },
  { id:'u3', username:'zara_flux', displayName:'Zara Flux', email:'zara@nexora.app', bio:'Design is my language 🎨', status:'In a creative zone', avatar:null, online:false, lastSeen:'2 hours ago', theme:'midnight', privacy:{messages:'everyone',lastSeen:'everyone',photo:'everyone'}, blocked:[] },
  { id:'u4', username:'rex_nova', displayName:'Rex Nova', email:'rex@nexora.app', bio:'Explorer of galaxies 🚀', status:'Somewhere in orbit', avatar:null, online:true, lastSeen:'now', theme:'midnight', privacy:{messages:'everyone',lastSeen:'everyone',photo:'everyone'}, blocked:[] },
  { id:'u5', username:'mia_stellar', displayName:'Mia Stellar', email:'mia@nexora.app', bio:'Music + Code = Life 🎵', status:'Listening to the universe', avatar:null, online:false, lastSeen:'5 min ago', theme:'midnight', privacy:{messages:'everyone',lastSeen:'everyone',photo:'everyone'}, blocked:[] },
];

const EMOJIS = ['👍','❤️','😂','😮','😢','🔥','✨','🙌','💯','🎉','😍','🤔','💜','⚡','🌟','🫡'];

// ===== SEED MESSAGES =====
const now = Date.now();
const SEED_GLOBAL_MSGS = [
  { id:'gm1', senderId:'u1', text:'Welcome to Nexora Global Room! 🌍 Say hello to the world!', timestamp: now - 3600000*3, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
  { id:'gm2', senderId:'u2', text:'This place feels like the future of messaging! 🚀', timestamp: now - 3600000*2.5, reactions:{'❤️':['u1'],'🔥':['u3','u4']}, replyTo:null, edited:false, deleted:false, attachments:[] },
  { id:'gm3', senderId:'u3', text:'Absolutely stunning design. The glassmorphism is everything ✨', timestamp: now - 3600000*2, reactions:{'💯':['u2']}, replyTo:'gm2', edited:false, deleted:false, attachments:[] },
  { id:'gm4', senderId:'u4', text:'Anyone else from the Asia-Pacific region? 🌏', timestamp: now - 3600000*1.5, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
  { id:'gm5', senderId:'u5', text:'Joining from Europe! This global room concept is brilliant 💜', timestamp: now - 3600000*1, reactions:{'👍':['u1','u4']}, replyTo:null, edited:false, deleted:false, attachments:[] },
  { id:'gm6', senderId:'u1', text:'The real-time presence is so smooth. Feels premium 💎', timestamp: now - 1800000, reactions:{'✨':['u2','u3','u5']}, replyTo:null, edited:false, deleted:false, attachments:[] },
  { id:'gm7', senderId:'u2', text:'Can\'t wait to see what features come next! 👀', timestamp: now - 900000, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
];

const SEED_DM_MSGS = {
  'u2': [
    { id:'dm1', senderId:'u2', text:'Hey! Just tested Nexora — it\'s incredible 🤩', timestamp: now - 86400000, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
    { id:'dm2', senderId:'me', text:'Right?! The design is next level. Love the glassmorphism 💎', timestamp: now - 86400000 + 60000, reactions:{'❤️':['u2']}, replyTo:null, edited:false, deleted:false, attachments:[] },
    { id:'dm3', senderId:'u2', text:'When are we doing that collab project?', timestamp: now - 3600000, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
  ],
  'u3': [
    { id:'dm4', senderId:'u3', text:'Saw your design work — absolutely stunning!', timestamp: now - 7200000, reactions:{'🔥':['me']}, replyTo:null, edited:false, deleted:false, attachments:[] },
    { id:'dm5', senderId:'me', text:'Thank you so much! Your feedback means everything 🙌', timestamp: now - 7100000, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
  ],
};

const SEED_GROUPS = [
  {
    id: 'g1', name: 'Design Collective', avatar: null, description: 'A space for designers and creators',
    members: ['me','u1','u3','u5'], admins: ['me'],
    createdAt: now - 86400000 * 7,
    messages: [
      { id:'grp1', senderId:'u1', text:'Welcome to Design Collective! 🎨', timestamp: now - 86400000*5, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
      { id:'grp2', senderId:'u3', text:'Excited to collaborate with everyone here!', timestamp: now - 86400000*4, reactions:{'🙌':['u1','me']}, replyTo:null, edited:false, deleted:false, attachments:[] },
      { id:'grp3', senderId:'me', text:'Let\'s kick things off! Sharing my latest mockup soon 👀', timestamp: now - 86400000*2, reactions:{'🔥':['u1','u3','u5']}, replyTo:null, edited:false, deleted:false, attachments:[] },
      { id:'grp4', senderId:'u5', text:'Can\'t wait! @me Your work is always inspiring ✨', timestamp: now - 3600000*4, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
    ]
  },
  {
    id: 'g2', name: 'Nexora Builders', avatar: null, description: 'Building the future together',
    members: ['me','u2','u4'], admins: ['me','u2'],
    createdAt: now - 86400000 * 3,
    messages: [
      { id:'grp5', senderId:'u2', text:'Let\'s ship something amazing this sprint 🚀', timestamp: now - 86400000*2, reactions:{'💯':['me','u4']}, replyTo:null, edited:false, deleted:false, attachments:[] },
      { id:'grp6', senderId:'u4', text:'Already on it! Backend APIs are looking solid 🔧', timestamp: now - 86400000, reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] },
      { id:'grp7', senderId:'me', text:'UI polish pass happening today. Stay tuned! ⚡', timestamp: now - 1800000, reactions:{'🔥':['u2','u4']}, replyTo:null, edited:false, deleted:false, attachments:[] },
    ]
  }
];

// ===== LOCAL STORAGE HELPERS =====
const LS = {
  get: (k, def) => { try { const v=localStorage.getItem(k); return v?JSON.parse(v):def; } catch{return def;} },
  set: (k, v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch{} },
};

// ===== UTILS =====
const uid = () => Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const formatTime = (ts) => {
  const d = new Date(ts), h=d.getHours(), m=d.getMinutes();
  return `${h%12||12}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`;
};
const formatDate = (ts) => {
  const d=new Date(ts), now=new Date();
  if(d.toDateString()===now.toDateString()) return 'Today';
  const y=new Date(now); y.setDate(y.getDate()-1);
  if(d.toDateString()===y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
};
const isSameDay = (a,b) => new Date(a).toDateString()===new Date(b).toDateString();
const hashPassword = (pw) => btoa(unescape(encodeURIComponent(pw+'NEXORA_SALT'))).slice(0,32);
const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// ===== NOTIFICATIONS SEED =====
const SEED_NOTIFICATIONS = [
  { id:'n1', type:'dm', text:'Leon Sage sent you a message', time: now-3600000, unread:true },
  { id:'n2', type:'reaction', text:'Zara Flux reacted ❤️ to your message', time: now-7200000, unread:true },
  { id:'n3', type:'group', text:'You were added to Design Collective', time: now-86400000, unread:false },
  { id:'n4', type:'mention', text:'Mia Stellar mentioned you in Nexora Builders', time: now-172800000, unread:false },
];
