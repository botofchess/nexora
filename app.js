// ============================================================
// NEXORA — FULL APPLICATION
// ============================================================

// ===== AVATAR COMPONENT =====
const Avatar = ({ user, size=46, showStatus=false }) => {
  const bg = avatarColor(user?.id||user?.username||'');
  const sz = { width:size, height:size, minWidth:size, minHeight:size, fontSize: size*0.38 };
  return (
    <div style={{ position:'relative', display:'inline-flex', flexShrink:0 }}>
      <div className="chat-avatar-inner" style={{ ...sz, borderRadius:'50%', background: user?.avatar?'transparent':bg }}>
        {user?.avatar ? <img src={user.avatar} alt="" /> : initials(user?.displayName||user?.username||'?')}
      </div>
      {showStatus && <span className={`status-dot ${user?.online?'online':'offline'}`} style={{position:'absolute',bottom:1,right:1}}/>}
    </div>
  );
};

// ===== TOAST SYSTEM =====
let _addToast = null;
const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  _addToast = (msg, type='info') => {
    const t = { id:uid(), msg, type };
    setToasts(p => [...p, t]);
    setTimeout(() => setToasts(p => p.filter(x=>x.id!==t.id)), 3000);
  };
  const icons = { success:'✅', error:'❌', info:'💬', warning:'⚠️' };
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span className="toast-icon">{icons[t.type]||'💬'}</span>
          <span className="toast-msg">{t.msg}</span>
        </div>
      ))}
    </div>
  );
};
const toast = (msg, type='info') => _addToast && _addToast(msg, type);

// ===== SPLASH SCREEN =====
const SplashScreen = () => (
  <div className="splash">
    <div className="splash-logo">
      <div className="splash-icon">💫</div>
      <span className="splash-name">Nexora</span>
    </div>
    <p className="splash-tagline">Premium Global Messaging</p>
    <div className="splash-dots">
      <div className="splash-dot" />
      <div className="splash-dot" />
      <div className="splash-dot" />
    </div>
  </div>
);

// ===== LOGIN SCREEN =====
const LoginScreen = ({ onLogin, onSwitch }) => {
  const [form, setForm] = useState({ identifier:'', password:'' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.identifier.trim()) e.identifier = 'Email or username required';
    if (!form.password) e.password = 'Password required';
    return e;
  };
  const handle = (k,v) => setForm(p=>({...p,[k]:v}));
  const submit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      const users = LS.get('nexora_users', SEED_USERS);
      const u = users.find(x => (x.email===form.identifier||x.username===form.identifier) && x.passwordHash===hashPassword(form.password));
      if (!u) { setErrors({ password:'Invalid credentials. Try ava@nexora.app / password' }); setLoading(false); return; }
      LS.set('nexora_session', { userId: u.id, token: uid() });
      onLogin(u);
    }, 800);
  };
  const handleKey = (e) => e.key==='Enter' && submit();

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">💫</div>
          <span className="auth-logo-name">Nexora</span>
        </div>
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-subtitle">Sign in to your Nexora account</p>
        <div className="form-group">
          <label className="form-label">Email or Username</label>
          <input className={`form-input ${errors.identifier?'error':''}`} placeholder="ava@nexora.app" value={form.identifier} onChange={e=>handle('identifier',e.target.value)} onKeyDown={handleKey} autoFocus />
          {errors.identifier && <p className="form-error">{errors.identifier}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" className={`form-input ${errors.password?'error':''}`} placeholder="••••••••" value={form.password} onChange={e=>handle('password',e.target.value)} onKeyDown={handleKey} />
          {errors.password && <p className="form-error">{errors.password}</p>}
        </div>
        <button className="btn btn-primary mt-4" onClick={submit} disabled={loading}>
          {loading ? '⏳ Signing in...' : '→ Sign In'}
        </button>
        <p className="auth-switch">Don't have an account? <a onClick={onSwitch}>Create one</a></p>
        <p style={{textAlign:'center',marginTop:12,fontSize:'0.78rem',color:'var(--text-muted)'}}>
          Demo: <strong style={{color:'var(--text-accent)'}}>ava@nexora.app</strong> / <strong style={{color:'var(--text-accent)'}}>password</strong>
        </p>
      </div>
    </div>
  );
};

// ===== SIGNUP SCREEN =====
const SignupScreen = ({ onLogin, onSwitch }) => {
  const [form, setForm] = useState({ username:'', displayName:'', email:'', password:'', confirm:'', bio:'', avatar:null });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handle = (k,v) => setForm(p=>({...p,[k]:v}));
  const validate = () => {
    const e = {};
    if (!form.username.trim() || form.username.length < 3) e.username = 'Username must be at least 3 characters';
    if (!/^[a-z0-9_]+$/.test(form.username)) e.username = 'Only lowercase letters, numbers, underscores';
    if (!form.displayName.trim()) e.displayName = 'Display name required';
    if (!validateEmail(form.email)) e.email = 'Valid email required';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleAvatar = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5*1024*1024) { toast('Image too large (max 5MB)', 'error'); return; }
    const r = new FileReader();
    r.onload = (ev) => handle('avatar', ev.target.result);
    r.readAsDataURL(f);
  };

  const submit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    setTimeout(() => {
      const users = LS.get('nexora_users', SEED_USERS);
      if (users.find(u=>u.email===form.email)) { setErrors({email:'Email already in use'}); setLoading(false); return; }
      if (users.find(u=>u.username===form.username)) { setErrors({username:'Username taken'}); setLoading(false); return; }
      const newUser = {
        id: 'u'+uid(), username: form.username, displayName: form.displayName,
        email: form.email, passwordHash: hashPassword(form.password),
        bio: form.bio||'Hey there! I am using Nexora.', status:'Available',
        avatar: form.avatar||null, online:true, lastSeen:'now',
        theme:'midnight', privacy:{messages:'everyone',lastSeen:'everyone',photo:'everyone'}, blocked:[]
      };
      LS.set('nexora_users', [...users, newUser]);
      LS.set('nexora_session', { userId: newUser.id, token: uid() });
      onLogin(newUser);
      toast('Welcome to Nexora! 🎉', 'success');
    }, 1000);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">💫</div>
          <span className="auth-logo-name">Nexora</span>
        </div>
        <h2 className="auth-title">Create account</h2>
        <p className="auth-subtitle">Join the premium global messaging experience</p>
        <div className="avatar-upload">
          <div className="avatar-preview" onClick={()=>fileRef.current?.click()}>
            {form.avatar ? <img src={form.avatar} alt="" /> : (form.displayName?initials(form.displayName):'📸')}
          </div>
          <span style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>Tap to add profile photo</span>
          <input type="file" accept="image/*" ref={fileRef} style={{display:'none'}} onChange={handleAvatar} />
        </div>
        {[
          {k:'username',label:'Username',placeholder:'ava_cosmos',type:'text'},
          {k:'displayName',label:'Display Name',placeholder:'Ava Cosmos',type:'text'},
          {k:'email',label:'Email',placeholder:'ava@nexora.app',type:'email'},
          {k:'bio',label:'Bio (optional)',placeholder:'Tell the world about you...',type:'text'},
          {k:'password',label:'Password',placeholder:'••••••••',type:'password'},
          {k:'confirm',label:'Confirm Password',placeholder:'••••••••',type:'password'},
        ].map(f => (
          <div key={f.k} className="form-group">
            <label className="form-label">{f.label}</label>
            <input type={f.type} className={`form-input ${errors[f.k]?'error':''}`} placeholder={f.placeholder} value={form[f.k]} onChange={e=>handle(f.k,e.target.value)} />
            {errors[f.k] && <p className="form-error">{errors[f.k]}</p>}
          </div>
        ))}
        <button className="btn btn-primary mt-4" onClick={submit} disabled={loading}>
          {loading ? '⏳ Creating account...' : '✨ Create Account'}
        </button>
        <p className="auth-switch">Already have an account? <a onClick={onSwitch}>Sign in</a></p>
      </div>
    </div>
  );
};

// ===== EMOJI PICKER =====
const EmojiPicker = ({ onSelect, onClose }) => {
  const ref = useRef();
  useEffect(() => {
    const h = (e) => { if (!ref.current?.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div className="emoji-picker-wrap" ref={ref}>
      <div className="emoji-grid">
        {EMOJIS.map(e => (
          <button key={e} className="emoji-btn" onClick={()=>{ onSelect(e); onClose(); }}>{e}</button>
        ))}
      </div>
    </div>
  );
};

// ===== MESSAGE COMPONENT =====
const Message = ({ msg, isOwn, sender, onReact, onReply, onEdit, onDelete, onCopyReply, replyMsg, showAvatar }) => {
  const [hover, setHover] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(msg.text);

  const submitEdit = () => {
    if (editText.trim() && editText !== msg.text) onEdit(msg.id, editText.trim());
    setEditing(false);
  };

  if (msg.deleted) return (
    <div className={`message-row ${isOwn?'own':''}`}>
      {!isOwn && <div className="msg-avatar-wrap" style={{width:32,height:32}} />}
      <div className="msg-bubble-wrap">
        <div className="msg-bubble deleted">🚫 Message deleted</div>
      </div>
    </div>
  );

  return (
    <div className={`message-row ${isOwn?'own':''}`} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>{ setHover(false); setShowReactions(false); }}>
      {!isOwn && (
        <div className="msg-avatar-wrap">
          {showAvatar ? <Avatar user={sender} size={32} /> : <div style={{width:32,height:32}} />}
        </div>
      )}
      <div className="msg-bubble-wrap">
        {showAvatar && !isOwn && sender && <div className="msg-sender-name">{sender.displayName}</div>}
        <div className="msg-bubble" style={{position:'relative'}}>
          {msg.replyTo && replyMsg && (
            <div className="reply-preview">
              <div className="reply-author">{replyMsg.senderName || 'You'}</div>
              <div>{replyMsg.text?.slice(0,80)}{replyMsg.text?.length>80?'…':''}</div>
            </div>
          )}
          {msg.attachments?.map((att,i) => att.type==='image'
            ? <img key={i} className="msg-image" src={att.url} alt="attachment" />
            : <div key={i} className="msg-file">
                <span className="file-icon">📎</span>
                <div><div className="file-name">{att.name}</div><div className="file-size">{att.size}</div></div>
              </div>
          )}
          {editing ? (
            <div>
              <textarea style={{background:'transparent',border:'none',outline:'none',color:'inherit',fontFamily:'inherit',fontSize:'inherit',width:'100%',resize:'none',lineHeight:1.5,minHeight:40}} value={editText} onChange={e=>setEditText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&(e.preventDefault(),submitEdit())} autoFocus />
              <div style={{display:'flex',gap:6,marginTop:6}}>
                <button className="hover-action" onClick={submitEdit} title="Save">✓</button>
                <button className="hover-action" onClick={()=>setEditing(false)} title="Cancel">✕</button>
              </div>
            </div>
          ) : <span>{msg.text}</span>}
          {hover && !editing && (
            <div className="msg-hover-menu">
              <button className="hover-action" onClick={()=>setShowReactions(p=>!p)} title="React">😊</button>
              <button className="hover-action" onClick={()=>onReply(msg)} title="Reply">↩</button>
              {isOwn && <button className="hover-action" onClick={()=>{setEditing(true);setEditText(msg.text);}} title="Edit">✏️</button>}
              {isOwn && <button className="hover-action" onClick={()=>onDelete(msg.id)} title="Delete" style={{color:'#fc5c5c'}}>🗑</button>}
              {showReactions && (
                <div style={{position:'absolute',top:'100%',right:0,marginTop:4,background:'var(--bg-elevated)',border:'1px solid var(--border-soft)',borderRadius:12,padding:'8px',display:'flex',gap:4,flexWrap:'wrap',width:180,boxShadow:'var(--shadow-float)',zIndex:30}}>
                  {EMOJIS.slice(0,8).map(e => <button key={e} className="emoji-btn" onClick={()=>{onReact(msg.id,e);setShowReactions(false);}}>{e}</button>)}
                </div>
              )}
            </div>
          )}
        </div>
        {Object.keys(msg.reactions||{}).length>0 && (
          <div className="msg-reactions">
            {Object.entries(msg.reactions).map(([emoji,users])=>users.length>0&&(
              <div key={emoji} className={`reaction-chip ${users.includes('me')?'mine':''}`} onClick={()=>onReact(msg.id,emoji)}>
                <span>{emoji}</span>
                <span className="reaction-count">{users.length}</span>
              </div>
            ))}
          </div>
        )}
        <div className="msg-meta">
          <span className="msg-time">{formatTime(msg.timestamp)}</span>
          {msg.edited && <span className="msg-edited">edited</span>}
          {isOwn && <span className="msg-status">✓✓</span>}
        </div>
      </div>
    </div>
  );
};

// ===== CHAT WINDOW =====
const ChatWindow = ({ chat, currentUser, allUsers, onUpdateMessages, onClose, showInfo, onToggleInfo }) => {
  const [messages, setMessages] = useState(chat.messages||[]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [typing, setTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const bottomRef = useRef();
  const fileRef = useRef();
  const inputRef = useRef();
  const typingTimer = useRef();

  // Simulate real-time typing & incoming messages
  useEffect(() => {
    setMessages(chat.messages||[]);
    setReplyTo(null);
  }, [chat.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages, typingUsers]);

  // Simulate occasional typing from other users
  useEffect(() => {
    if (chat.type !== 'global' && chat.type !== 'dm') return;
    const sim = setInterval(() => {
      if (Math.random() > 0.85) {
        const others = chat.type==='global'
          ? SEED_USERS.filter(u=>Math.random()>0.6).slice(0,2)
          : chat.type==='dm' ? [chat.with] : [];
        if (others.length) {
          setTypingUsers(others);
          setTimeout(()=>setTypingUsers([]), 2500);
        }
      }
    }, 8000);
    return () => clearInterval(sim);
  }, [chat.id]);

  // Simulate incoming message for global room
  useEffect(() => {
    if (chat.type !== 'global') return;
    const sim = setInterval(() => {
      if (Math.random() > 0.75) {
        const sender = SEED_USERS[Math.floor(Math.random()*SEED_USERS.length)];
        const phrases = [
          'This global room is amazing! 🌍','Anyone online right now?','Nexora feels like the future 🚀',
          'Love the premium design ✨','Building something incredible here! 💎','The animations are so smooth 🎯',
        ];
        const newMsg = {
          id: uid(), senderId: sender.id,
          text: phrases[Math.floor(Math.random()*phrases.length)],
          timestamp: Date.now(), reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[]
        };
        setMessages(p => {
          const updated = [...p, newMsg];
          onUpdateMessages(chat.id, updated);
          return updated;
        });
      }
    }, 15000);
    return () => clearInterval(sim);
  }, [chat.id]);

  const sendMessage = () => {
    if (!text.trim()) return;
    const newMsg = {
      id: uid(), senderId: 'me', text: text.trim(),
      timestamp: Date.now(), reactions:{}, replyTo: replyTo?.id||null,
      edited:false, deleted:false, attachments:[]
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    onUpdateMessages(chat.id, updated);
    setText(''); setReplyTo(null);
    // Simulate reply for DM
    if (chat.type === 'dm') {
      setTimeout(() => {
        if (Math.random() > 0.4) {
          const replies = ['Got it! 👍','Interesting... 🤔','Totally agree!','Nice one! ✨','Will do! 💪','That\'s great 🎉'];
          const r = { id:uid(), senderId:chat.with.id, text:replies[Math.floor(Math.random()*replies.length)], timestamp:Date.now(), reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[] };
          setMessages(p => { const u=[...p,r]; onUpdateMessages(chat.id,u); return u; });
        }
      }, 1500 + Math.random()*2000);
    }
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 20*1024*1024) { toast('File too large (max 20MB)', 'error'); return; }
    const isImg = f.type.startsWith('image/');
    const r = new FileReader();
    r.onload = (ev) => {
      const att = isImg ? { type:'image', url:ev.target.result, name:f.name } : { type:'file', url:ev.target.result, name:f.name, size:`${(f.size/1024).toFixed(1)} KB` };
      const newMsg = { id:uid(), senderId:'me', text:'', timestamp:Date.now(), reactions:{}, replyTo:null, edited:false, deleted:false, attachments:[att] };
      const updated = [...messages, newMsg];
      setMessages(updated);
      onUpdateMessages(chat.id, updated);
      toast(`${isImg?'Image':'File'} sent! 📎`, 'success');
    };
    r.readAsDataURL(f);
  };

  const handleReact = (msgId, emoji) => {
    setMessages(p => p.map(m => {
      if (m.id !== msgId) return m;
      const reactions = {...m.reactions};
      if (!reactions[emoji]) reactions[emoji] = [];
      const idx = reactions[emoji].indexOf('me');
      if (idx >= 0) reactions[emoji].splice(idx,1);
      else reactions[emoji].push('me');
      return {...m, reactions};
    }));
  };
  const handleEdit = (msgId, newText) => {
    setMessages(p => p.map(m => m.id===msgId ? {...m,text:newText,edited:true} : m));
  };
  const handleDelete = (msgId) => {
    setMessages(p => p.map(m => m.id===msgId ? {...m,deleted:true,text:''} : m));
  };

  const getUser = (id) => id==='me' ? currentUser : (allUsers.find(u=>u.id===id)||SEED_USERS.find(u=>u.id===id));

  // Group messages for display
  const renderMessages = () => {
    const items = [];
    let lastDate = null;
    messages.forEach((msg, i) => {
      const prevMsg = messages[i-1];
      const showDate = !lastDate || !isSameDay(lastDate, msg.timestamp);
      if (showDate) {
        items.push(<div key={'date-'+msg.id} className="day-separator"><span>{formatDate(msg.timestamp)}</span></div>);
        lastDate = msg.timestamp;
      }
      const isOwn = msg.senderId === 'me';
      const sender = getUser(msg.senderId);
      const sameGroup = prevMsg && prevMsg.senderId===msg.senderId && !showDate && (msg.timestamp-prevMsg.timestamp<120000);
      const replyMsg = msg.replyTo ? messages.find(m=>m.id===msg.replyTo) : null;
      if (replyMsg) {
        const rs = getUser(replyMsg.senderId);
        replyMsg.senderName = rs?.displayName || (replyMsg.senderId==='me'?'You':'Unknown');
      }
      items.push(
        <Message key={msg.id} msg={msg} isOwn={isOwn} sender={sender}
          onReact={handleReact} onReply={setReplyTo} onEdit={handleEdit} onDelete={handleDelete}
          replyMsg={replyMsg} showAvatar={!sameGroup} />
      );
    });
    return items;
  };

  const otherUser = chat.type==='dm' ? chat.with : null;
  const isGlobal = chat.type==='global';
  const isGroup = chat.type==='group';

  const headerSub = typingUsers.length>0
    ? `${typingUsers.map(u=>u.displayName).join(', ')} ${typingUsers.length===1?'is':'are'} typing...`
    : isGlobal ? `${SEED_USERS.length + 1} members online`
    : isGroup ? `${chat.members?.length||0} members`
    : otherUser?.online ? 'Online' : `Last seen ${otherUser?.lastSeen||'recently'}`;

  return (
    <div className="main-area">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-avatar">
          {isGlobal ? (
            <div style={{width:42,height:42,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,boxShadow:'0 0 16px var(--accent-glow)'}}>🌍</div>
          ) : isGroup ? (
            <div style={{width:42,height:42,borderRadius:'50%',background:avatarColor(chat.id),display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,fontWeight:700,color:'#fff'}}>{initials(chat.name)}</div>
          ) : (
            <Avatar user={otherUser} size={42} showStatus />
          )}
        </div>
        <div className="chat-header-info">
          <div className="chat-header-name">{isGlobal?'🌍 Global Room':isGroup?chat.name:otherUser?.displayName}</div>
          <div className={`chat-header-sub ${typingUsers.length>0?'typing':''}`}>{headerSub}</div>
        </div>
        <div className="chat-header-actions">
          {isGroup && <button className="btn btn-icon" onClick={onToggleInfo} title="Group Info">👥</button>}
          {!isGroup && !isGlobal && <button className="btn btn-icon" onClick={onToggleInfo} title="Profile">ℹ️</button>}
          <button className="btn btn-icon" title="Search">🔍</button>
          <button className="btn btn-icon" title="More">⋮</button>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-area">
        {messages.length===0 && (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flex:1,gap:12,opacity:0.6,marginTop:80}}>
            <div style={{fontSize:'3rem'}}>{isGlobal?'🌍':isGroup?'👥':'💬'}</div>
            <div style={{fontWeight:700,fontSize:'1rem',color:'var(--text-secondary)'}}>
              {isGlobal?'Say hello to the world!':isGroup?`Welcome to ${chat.name}!`:`Start chatting with ${otherUser?.displayName}`}
            </div>
          </div>
        )}
        {renderMessages()}
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            <Avatar user={typingUsers[0]} size={24} />
            <div className="typing-dots">
              <div className="typing-dot"/><div className="typing-dot"/><div className="typing-dot"/>
            </div>
            <span className="typing-text">{typingUsers[0].displayName} is typing</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="composer-area" style={{position:'relative'}}>
        {replyTo && (
          <div className="reply-bar">
            <span style={{fontSize:'0.9rem'}}>↩</span>
            <div className="reply-bar-text">
              <strong>Replying to {replyTo.senderId==='me'?'yourself':getUser(replyTo.senderId)?.displayName}</strong>
              <div style={{marginTop:2,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:300}}>{replyTo.text?.slice(0,80)}</div>
            </div>
            <button className="close-btn" onClick={()=>setReplyTo(null)}>✕</button>
          </div>
        )}
        <div className="composer-row">
          <div className="composer-input-wrap">
            <textarea ref={inputRef} className="composer-input" placeholder={isGlobal?'Message the world...':'Message...'} value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage();} }} rows={1} />
            <div className="composer-tools">
              <button className="composer-tool" onClick={()=>fileRef.current?.click()} title="Attach">📎</button>
              <button className="composer-tool" onClick={()=>setShowEmoji(p=>!p)} title="Emoji">😊</button>
            </div>
          </div>
          <button className="send-btn" onClick={sendMessage} disabled={!text.trim()} title="Send">➤</button>
        </div>
        <input type="file" ref={fileRef} style={{display:'none'}} accept="image/*,application/pdf,.txt,.doc,.docx" onChange={handleFile} />
        {showEmoji && (
          <div style={{position:'absolute',bottom:'100%',right:60,marginBottom:4}}>
            <EmojiPicker onSelect={e=>setText(p=>p+e)} onClose={()=>setShowEmoji(false)} />
          </div>
        )}
      </div>
    </div>
  );
};

// ===== PROFILE / INFO PANEL =====
const InfoPanel = ({ chat, currentUser, allUsers, onClose, onBlock, onReport }) => {
  const isDM = chat.type==='dm';
  const isGroup = chat.type==='group';
  const user = isDM ? chat.with : null;

  return (
    <div className="right-panel">
      <div style={{padding:'16px 16px 0',display:'flex',justifyContent:'flex-end'}}>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>
      <div className="panel-header">
        {isDM ? (
          <>
            <div className="panel-avatar" style={{background:avatarColor(user?.id||'')}}>
              {user?.avatar ? <img src={user.avatar} alt="" /> : initials(user?.displayName||'')}
            </div>
            <div className="panel-name">{user?.displayName}</div>
            <div className="panel-status">{user?.online?'🟢 Online':`Last seen ${user?.lastSeen}`}</div>
            <div style={{fontSize:'0.8rem',color:'var(--text-muted)',padding:'8px 16px',textAlign:'center'}}>{user?.bio}</div>
          </>
        ) : isGroup ? (
          <>
            <div className="panel-avatar" style={{background:avatarColor(chat.id)}}>
              {initials(chat.name)}
            </div>
            <div className="panel-name">{chat.name}</div>
            <div className="panel-status">{chat.members?.length} members</div>
            {chat.description && <div style={{fontSize:'0.8rem',color:'var(--text-muted)',padding:'8px 16px',textAlign:'center'}}>{chat.description}</div>}
          </>
        ) : (
          <>
            <div style={{width:80,height:80,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent-primary),var(--accent-secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',margin:'0 auto 12px',boxShadow:'0 0 20px var(--accent-glow)'}}>🌍</div>
            <div className="panel-name">Global Room</div>
            <div className="panel-status">Public · All members</div>
          </>
        )}
        <div className="panel-actions">
          {isDM && <>
            <button className="btn btn-icon" title="Call" style={{fontSize:'1.1rem'}}>📞</button>
            <button className="btn btn-icon" title="Video" style={{fontSize:'1.1rem'}}>📹</button>
          </>}
          <button className="btn btn-icon" title="Search" style={{fontSize:'1.1rem'}}>🔍</button>
          <button className="btn btn-icon" title="Mute" style={{fontSize:'1.1rem'}}>🔕</button>
        </div>
      </div>

      {isGroup && (
        <div className="panel-section">
          <div className="panel-section-title">Members ({chat.members?.length})</div>
          {(chat.members||[]).map(mid => {
            const m = mid==='me' ? currentUser : (allUsers.find(u=>u.id===mid)||SEED_USERS.find(u=>u.id===mid));
            return m ? (
              <div key={mid} className="member-item">
                <Avatar user={m} size={34} showStatus />
                <div className="member-name">{m.displayName}</div>
                <span className={`member-role ${chat.admins?.includes(mid)?'admin':'member'}`}>
                  {chat.admins?.includes(mid)?'Admin':'Member'}
                </span>
              </div>
            ) : null;
          })}
        </div>
      )}

      {isDM && (
        <div className="panel-section">
          <div className="panel-section-title">Shared Media</div>
          <div className="media-grid">
            {[...Array(6)].map((_,i) => (
              <div key={i} className="media-thumb">🖼</div>
            ))}
          </div>
        </div>
      )}

      {isDM && (
        <div className="panel-section" style={{display:'flex',flexDirection:'column',gap:8}}>
          <button className="btn btn-ghost w-full" onClick={()=>{ toast('User blocked','info'); }}>🚫 Block User</button>
          <button className="btn btn-danger w-full" onClick={()=>{ toast('Report submitted','info'); }}>⚠️ Report User</button>
        </div>
      )}
    </div>
  );
};

// ===== PROFILE MODAL =====
const ProfileModal = ({ user, onClose, onUpdate }) => {
  const [form, setForm] = useState({ displayName:user.displayName, bio:user.bio||'', status:user.status||'' });
  const [avatar, setAvatar] = useState(user.avatar);
  const fileRef = useRef();

  const handle = (k,v) => setForm(p=>({...p,[k]:v}));
  const handleAv = (e) => {
    const f = e.target.files?.[0]; if(!f) return;
    const r = new FileReader(); r.onload=(ev)=>setAvatar(ev.target.result); r.readAsDataURL(f);
  };
  const save = () => {
    if (!form.displayName.trim()) { toast('Display name required','error'); return; }
    onUpdate({...user,...form,avatar});
    toast('Profile updated! ✨','success');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">✏️ Edit Profile</span>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="avatar-upload">
            <div className="avatar-preview" onClick={()=>fileRef.current?.click()}>
              {avatar ? <img src={avatar} alt="" /> : <span style={{background:avatarColor(user.id),width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',borderRadius:'50%',fontSize:'2rem',fontWeight:700,color:'#fff'}}>{initials(form.displayName)}</span>}
            </div>
            <span style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>Click to change photo</span>
            <input type="file" accept="image/*" ref={fileRef} style={{display:'none'}} onChange={handleAv} />
          </div>
          {[{k:'displayName',l:'Display Name'},{k:'bio',l:'Bio'},{k:'status',l:'Status'}].map(f=>(
            <div key={f.k} className="form-group">
              <label className="form-label">{f.l}</label>
              <input className="form-input" value={form[f.k]} onChange={e=>handle(f.k,e.target.value)} />
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{width:'auto'}} onClick={save}>Save Changes</button>
        </div>
      </div>
    </div>
  );
};

// ===== CREATE GROUP MODAL =====
const CreateGroupModal = ({ currentUser, allUsers, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState('');
  const everyone = [...SEED_USERS, ...allUsers].filter((u,i,a)=>a.findIndex(x=>x.id===u.id)===i).filter(u=>u.id!==currentUser.id);
  const filtered = everyone.filter(u=>u.displayName.toLowerCase().includes(search.toLowerCase())||u.username.toLowerCase().includes(search.toLowerCase()));

  const toggle = (id) => setSelected(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
  const create = () => {
    if (!name.trim()) { toast('Group name required','error'); return; }
    if (selected.length < 1) { toast('Add at least 1 member','error'); return; }
    onCreate({ name:name.trim(), description:desc, members:['me',...selected], admins:['me'] });
    toast(`Group "${name}" created! 🎉`, 'success');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">👥 New Group</span>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Group Name</label>
            <input className="form-input" placeholder="Design Team, Project Alpha..." value={name} onChange={e=>setName(e.target.value)} autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">Description (optional)</label>
            <input className="form-input" placeholder="What's this group about?" value={desc} onChange={e=>setDesc(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Add Members</label>
            <input className="form-input" placeholder="Search users..." value={search} onChange={e=>setSearch(e.target.value)} style={{marginBottom:8}} />
            <div style={{maxHeight:200,overflowY:'auto',border:'1px solid var(--border-subtle)',borderRadius:'var(--radius-md)',padding:4}}>
              {filtered.map(u=>(
                <div key={u.id} className="user-search-item" onClick={()=>toggle(u.id)} style={{background:selected.includes(u.id)?'var(--accent-glow-soft)':'',border:selected.includes(u.id)?'1px solid var(--border-accent)':'1px solid transparent',borderRadius:'var(--radius-md)'}}>
                  <Avatar user={u} size={36} showStatus />
                  <div>
                    <div className="user-search-name">{u.displayName}</div>
                    <div className="user-search-username">@{u.username}</div>
                  </div>
                  {selected.includes(u.id) && <span style={{marginLeft:'auto',color:'var(--accent-primary)'}}>✓</span>}
                </div>
              ))}
            </div>
          </div>
          {selected.length > 0 && <div style={{fontSize:'0.8rem',color:'var(--text-accent)',marginTop:4}}>{selected.length} member{selected.length!==1?'s':''} selected</div>}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{width:'auto'}} onClick={create}>Create Group ✨</button>
        </div>
      </div>
    </div>
  );
};

// ===== NEW DM MODAL =====
const NewDMModal = ({ currentUser, allUsers, onClose, onStart }) => {
  const [search, setSearch] = useState('');
  const everyone = [...SEED_USERS, ...allUsers].filter((u,i,a)=>a.findIndex(x=>x.id===u.id)===i).filter(u=>u.id!==currentUser.id);
  const filtered = everyone.filter(u=>u.displayName.toLowerCase().includes(search.toLowerCase())||u.username.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">💬 New Message</span>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <input className="form-input" placeholder="Search people..." value={search} onChange={e=>setSearch(e.target.value)} autoFocus style={{marginBottom:12}} />
          <div style={{maxHeight:340,overflowY:'auto',display:'flex',flexDirection:'column',gap:2}}>
            {filtered.map(u=>(
              <div key={u.id} className="user-search-item" onClick={()=>{onStart(u);onClose();}}>
                <Avatar user={u} size={40} showStatus />
                <div>
                  <div className="user-search-name">{u.displayName}</div>
                  <div className="user-search-username">@{u.username} · {u.online?'🟢 Online':`Last seen ${u.lastSeen}`}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== SETTINGS PAGE =====
const SettingsPage = ({ currentUser, onUpdate, onClose, onLogout }) => {
  const [theme, setTheme] = useState(LS.get('nexora_theme','midnight'));
  const [notifs, setNotifs] = useState({ dm:true, group:true, global:false, mentions:true });
  const [privacy, setPrivacy] = useState(currentUser.privacy||{messages:'everyone',lastSeen:'everyone',photo:'everyone'});

  const themes = [
    { id:'midnight', label:'Midnight Obsidian', colors:['#7c5cfc','#5b8af0','#060608'] },
    { id:'gold', label:'Royal Gold', colors:['#f5c842','#e8a020','#060608'] },
    { id:'emerald', label:'Emerald Luxe', colors:['#2ffcb1','#00d084','#060608'] },
    { id:'sapphire', label:'Sapphire Neon', colors:['#38bdf8','#7c3aed','#060608'] },
  ];
  const applyTheme = (id) => {
    setTheme(id);
    LS.set('nexora_theme',id);
    const classes = ['theme-gold','theme-emerald','theme-sapphire'];
    document.body.classList.remove(...classes);
    if (id!=='midnight') document.body.classList.add('theme-'+id);
    onUpdate({...currentUser,theme:id});
    toast('Theme applied! ✨','success');
  };

  return (
    <div className="main-area">
      <div className="settings-page">
        <div className="settings-header">
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <button className="btn btn-icon" onClick={onClose}>←</button>
            <div className="settings-title">⚙️ Settings</div>
          </div>
        </div>
        <div className="settings-body">
          {/* Profile */}
          <div className="settings-section-label">Account</div>
          <div className="settings-item" onClick={()=>{}}>
            <div className="settings-item-left">
              <div className="settings-item-icon" style={{background:'rgba(124,92,252,0.15)'}}>👤</div>
              <div className="settings-item-info">
                <div className="settings-item-name">Profile</div>
                <div className="settings-item-desc">{currentUser.displayName} · @{currentUser.username}</div>
              </div>
            </div>
            <span className="settings-chevron">›</span>
          </div>

          {/* Notifications */}
          <div className="settings-section-label">Notifications</div>
          {Object.entries(notifs).map(([k,v])=>(
            <div key={k} className="settings-item">
              <div className="settings-item-left">
                <div className="settings-item-icon" style={{background:'rgba(91,138,240,0.15)'}}>
                  {k==='dm'?'💬':k==='group'?'👥':k==='global'?'🌍':'@'}
                </div>
                <div className="settings-item-info">
                  <div className="settings-item-name">{k==='dm'?'Direct Messages':k==='group'?'Group Messages':k==='global'?'Global Room':'Mentions'}</div>
                </div>
              </div>
              <div className={`toggle ${v?'on':''}`} onClick={()=>setNotifs(p=>({...p,[k]:!v}))}>
                <div className="toggle-thumb"/>
              </div>
            </div>
          ))}

          {/* Privacy */}
          <div className="settings-section-label">Privacy</div>
          {[{k:'messages',l:'Who can message me'},{k:'lastSeen',l:'Last Seen'},{k:'photo',l:'Profile Photo'}].map(f=>(
            <div key={f.k} className="settings-item">
              <div className="settings-item-left">
                <div className="settings-item-icon" style={{background:'rgba(47,252,177,0.12)'}}>🔒</div>
                <div className="settings-item-info">
                  <div className="settings-item-name">{f.l}</div>
                  <div className="settings-item-desc">{privacy[f.k]||'Everyone'}</div>
                </div>
              </div>
              <select className="select" style={{width:'auto',fontSize:'0.78rem'}} value={privacy[f.k]} onChange={e=>setPrivacy(p=>({...p,[f.k]:e.target.value}))}>
                <option>Everyone</option><option>Contacts</option><option>Nobody</option>
              </select>
            </div>
          ))}

          {/* Themes */}
          <div className="settings-section-label">Themes</div>
          <div className="theme-presets">
            {themes.map(t=>(
              <div key={t.id} className={`theme-preset ${theme===t.id?'active':''}`} onClick={()=>applyTheme(t.id)}>
                <div style={{display:'flex',gap:4}}>
                  {t.colors.map((c,i)=><div key={i} className="theme-dot" style={{background:c,width:16,height:16}}/>)}
                </div>
                <span className="theme-label">{t.label}</span>
              </div>
            ))}
          </div>

          {/* Danger zone */}
          <div className="settings-section-label">Account</div>
          <div className="settings-item" style={{cursor:'pointer'}} onClick={onLogout}>
            <div className="settings-item-left">
              <div className="settings-item-icon" style={{background:'rgba(252,92,92,0.12)'}}>🚪</div>
              <div className="settings-item-info">
                <div className="settings-item-name" style={{color:'#fc5c5c'}}>Log Out</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== NOTIFICATION PANEL =====
const NotificationPanel = ({ notifications, onClose, onMark }) => {
  const ref = useRef();
  useEffect(()=>{
    const h=(e)=>{ if(!ref.current?.contains(e.target)) onClose(); };
    setTimeout(()=>document.addEventListener('mousedown',h),0);
    return ()=>document.removeEventListener('mousedown',h);
  },[]);
  const icons = { dm:'💬', group:'👥', reaction:'❤️', mention:'@' };
  return (
    <div className="notification-dropdown" ref={ref}>
      <div className="notif-header">
        <span className="notif-title">🔔 Notifications</span>
        <button className="close-btn" style={{width:24,height:24}} onClick={onMark}>Mark all read</button>
      </div>
      {notifications.length===0 && <div style={{padding:'24px',textAlign:'center',color:'var(--text-muted)',fontSize:'0.85rem'}}>No notifications</div>}
      {notifications.map(n=>(
        <div key={n.id} className={`notif-item ${n.unread?'unread':''}`}>
          <div style={{width:32,height:32,borderRadius:'50%',background:'var(--bg-surface)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.9rem',flexShrink:0}}>
            {icons[n.type]||'💬'}
          </div>
          <div className="notif-content">
            <div className="notif-text">{n.text}</div>
            <div className="notif-time">{formatDate(n.time)} · {formatTime(n.time)}</div>
          </div>
          {n.unread && <div className="notif-dot"/>}
        </div>
      ))}
    </div>
  );
};

// ===== MAIN APP =====
const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [dmMessages, setDmMessages] = useState(LS.get('nexora_dms', SEED_DM_MSGS));
  const [globalMessages, setGlobalMessages] = useState(LS.get('nexora_global', SEED_GLOBAL_MSGS));
  const [groups, setGroups] = useState(LS.get('nexora_groups', SEED_GROUPS));
  const [activeChat, setActiveChat] = useState(null);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showNewDM, setShowNewDM] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState(SEED_NOTIFICATIONS);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  // Splash
  useEffect(() => { setTimeout(()=>setShowSplash(false), 3000); }, []);

  // Apply saved theme
  useEffect(() => {
    const t = LS.get('nexora_theme','midnight');
    if(t!=='midnight') document.body.classList.add('theme-'+t);
  }, []);

  // Check session
  useEffect(() => {
    const session = LS.get('nexora_session', null);
    if (session) {
      const users = LS.get('nexora_users', SEED_USERS);
      const u = users.find(x=>x.id===session.userId);
      if (u) { setCurrentUser(u); setAllUsers(users.filter(x=>x.id!==u.id)); }
    }
    // Ensure seed users have passwords
    const users = LS.get('nexora_users', null);
    if (!users) {
      const seeded = SEED_USERS.map(u=>({...u,passwordHash:hashPassword('password')}));
      LS.set('nexora_users', seeded);
    }
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    const users = LS.get('nexora_users', SEED_USERS);
    setAllUsers(users.filter(u=>u.id!==user.id));
  };
  const handleLogout = () => {
    LS.set('nexora_session', null);
    setCurrentUser(null);
    setActiveChat(null);
    setShowSettings(false);
    toast('Logged out. See you soon! 👋', 'info');
  };
  const handleUpdateUser = (updated) => {
    setCurrentUser(updated);
    const users = LS.get('nexora_users', SEED_USERS);
    LS.set('nexora_users', users.map(u=>u.id===updated.id?updated:u));
  };

  const buildGlobalChat = () => ({
    id: 'global', type:'global', name:'Global Room', messages: globalMessages
  });
  const buildDMChat = (user) => ({
    id: `dm_${user.id}`, type:'dm', with: user, messages: dmMessages[user.id]||[]
  });
  const buildGroupChat = (g) => ({ ...g, type:'group' });

  const handleSelectGlobal = () => {
    setActiveChat(buildGlobalChat());
    setMobileChatOpen(true);
    setShowSettings(false);
    setShowInfo(false);
  };
  const handleSelectDM = (user) => {
    setActiveChat(buildDMChat(user));
    setMobileChatOpen(true);
    setShowSettings(false);
    setShowInfo(false);
  };
  const handleSelectGroup = (g) => {
    setActiveChat(buildGroupChat(g));
    setMobileChatOpen(true);
    setShowSettings(false);
    setShowInfo(false);
  };

  const handleUpdateMessages = (chatId, msgs) => {
    if (chatId==='global') {
      setGlobalMessages(msgs);
      LS.set('nexora_global', msgs);
      if (activeChat?.id==='global') setActiveChat(p=>({...p,messages:msgs}));
    } else if (chatId.startsWith('dm_')) {
      const uid = chatId.replace('dm_','');
      const updated = {...dmMessages, [uid]:msgs};
      setDmMessages(updated);
      LS.set('nexora_dms', updated);
      if (activeChat?.id===chatId) setActiveChat(p=>({...p,messages:msgs}));
    } else {
      const updated = groups.map(g=>g.id===chatId?{...g,messages:msgs}:g);
      setGroups(updated);
      LS.set('nexora_groups', updated);
      if (activeChat?.id===chatId) setActiveChat(p=>({...p,messages:msgs}));
    }
  };

  const handleCreateGroup = (data) => {
    const newG = { id:'g'+uid(), ...data, messages:[], createdAt:Date.now() };
    const updated = [...groups, newG];
    setGroups(updated);
    LS.set('nexora_groups', updated);
    setActiveChat(buildGroupChat(newG));
    setMobileChatOpen(true);
  };

  const handleStartDM = (user) => {
    setActiveChat(buildDMChat(user));
    setMobileChatOpen(true);
  };

  const unreadCount = notifications.filter(n=>n.unread).length;

  // Build chat list for sidebar
  const getChatList = () => {
    const chats = [];
    // DMs
    const dmUsers = [...SEED_USERS, ...allUsers].filter((u,i,a)=>a.findIndex(x=>x.id===u.id)===i).filter(u=>u.id!==currentUser?.id);
    dmUsers.forEach(u => {
      const msgs = dmMessages[u.id]||[];
      const last = msgs[msgs.length-1];
      chats.push({ id:`dm_${u.id}`, type:'dm', user:u, lastMsg:last, timestamp:last?.timestamp||0 });
    });
    // Groups
    groups.forEach(g => {
      const last = g.messages?.[g.messages.length-1];
      chats.push({ id:g.id, type:'group', group:g, lastMsg:last, timestamp:last?.timestamp||0 });
    });
    return chats.sort((a,b)=>b.timestamp-a.timestamp);
  };

  const filteredChats = () => {
    const all = getChatList();
    const q = search.toLowerCase();
    const filtered = q ? all.filter(c=>{
      if (c.type==='dm') return c.user.displayName.toLowerCase().includes(q)||c.user.username.toLowerCase().includes(q);
      return c.group.name.toLowerCase().includes(q);
    }) : all;
    if (tab==='dms') return filtered.filter(c=>c.type==='dm');
    if (tab==='groups') return filtered.filter(c=>c.type==='group');
    return filtered;
  };

  const getLastMsgPreview = (chat) => {
    const m = chat.lastMsg;
    if (!m) return 'No messages yet';
    if (m.deleted) return '🚫 Message deleted';
    if (m.attachments?.length) return m.attachments[0].type==='image'?'📷 Photo':'📎 File';
    if (m.senderId==='me') return `You: ${m.text}`;
    return m.text;
  };

  if (showSplash) return <SplashScreen />;
  if (!currentUser) {
    return <>
      {authMode==='login'
        ? <LoginScreen onLogin={handleLogin} onSwitch={()=>setAuthMode('signup')} />
        : <SignupScreen onLogin={handleLogin} onSwitch={()=>setAuthMode('login')} />
      }
      <ToastContainer />
    </>;
  }

  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <div className={`sidebar ${mobileChatOpen&&window.innerWidth<768?'hidden':''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-icon">💫</div>
            <span className="brand-name">Nexora</span>
            <div style={{marginLeft:'auto',display:'flex',gap:6,position:'relative'}}>
              <button className="btn btn-icon" style={{width:32,height:32}} onClick={()=>setShowNotifs(p=>!p)} title="Notifications">
                🔔
                {unreadCount>0&&<span style={{position:'absolute',top:-4,right-4:0,minWidth:16,height:16,background:'var(--accent-primary)',borderRadius:'50%',fontSize:'0.65rem',fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',top:-2,right:-2,padding:'0 3px'}}>{unreadCount}</span>}
              </button>
              {showNotifs && <NotificationPanel notifications={notifications} onClose={()=>setShowNotifs(false)} onMark={()=>{setNotifications(p=>p.map(n=>({...n,unread:false})));toast('All marked as read','success');}} />}
            </div>
          </div>
          <div className="sidebar-user-mini" onClick={()=>setShowProfile(true)}>
            <Avatar user={currentUser} size={36} showStatus />
            <div style={{flex:1,minWidth:0}}>
              <div className="user-mini-name">{currentUser.displayName}</div>
              <div className="user-mini-status">@{currentUser.username}</div>
            </div>
            <span style={{fontSize:'0.9rem'}}>✏️</span>
          </div>
        </div>

        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input placeholder="Search chats & people..." value={search} onChange={e=>setSearch(e.target.value)} />
          {search && <button style={{background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer',fontSize:13}} onClick={()=>setSearch('')}>✕</button>}
        </div>

        <div className="sidebar-tabs">
          {[{id:'all',l:'All'},{id:'dms',l:'DMs'},{id:'groups',l:'Groups'}].map(t=>(
            <button key={t.id} className={`tab-btn ${tab===t.id?'active':''}`} onClick={()=>setTab(t.id)}>{t.l}</button>
          ))}
        </div>

        <div className="sidebar-list">
          {/* Global Room */}
          {(tab==='all'||tab==='global') && (
            <div className={`global-room-btn ${activeChat?.id==='global'?'active':''}`} onClick={handleSelectGlobal}>
              <div className="global-icon">🌍</div>
              <div className="global-info">
                <div className="global-name">Global Room</div>
                <div className="global-sub">Public · All members</div>
              </div>
              <div className="global-live"><div className="live-dot"/>LIVE</div>
            </div>
          )}

          {/* Chat list */}
          {filteredChats().length===0 && (
            <div style={{padding:'32px 12px',textAlign:'center',color:'var(--text-muted)',fontSize:'0.82rem'}}>
              {search ? 'No results found' : 'No conversations yet'}
            </div>
          )}
          {filteredChats().map(c=>{
            const isActive = activeChat?.id===c.id;
            if (c.type==='dm') return (
              <div key={c.id} className={`chat-item ${isActive?'active':''}`} onClick={()=>handleSelectDM(c.user)}>
                <div className="chat-avatar"><Avatar user={c.user} size={46} showStatus /></div>
                <div className="chat-meta">
                  <div className="chat-meta-top">
                    <span className="chat-name">{c.user.displayName}</span>
                    <span className="chat-time">{c.lastMsg?formatTime(c.lastMsg.timestamp):''}</span>
                  </div>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                    <span className="chat-preview">{getLastMsgPreview(c)}</span>
                  </div>
                </div>
              </div>
            );
            return (
              <div key={c.id} className={`chat-item ${isActive?'active':''}`} onClick={()=>handleSelectGroup(c.group)}>
                <div className="chat-avatar">
                  <div className="chat-avatar-inner" style={{background:avatarColor(c.id)}}>{initials(c.group.name)}</div>
                </div>
                <div className="chat-meta">
                  <div className="chat-meta-top">
                    <span className="chat-name">{c.group.name}</span>
                    <span className="chat-time">{c.lastMsg?formatTime(c.lastMsg.timestamp):''}</span>
                  </div>
                  <span className="chat-preview">{getLastMsgPreview(c)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <button className="btn btn-icon" style={{flex:1}} onClick={()=>setShowNewDM(true)} title="New DM">✉️ New DM</button>
          <button className="btn btn-icon" style={{flex:1}} onClick={()=>setShowGroupModal(true)} title="New Group">👥 Group</button>
          <button className="btn btn-icon" onClick={()=>{setShowSettings(true);setActiveChat(null);setMobileChatOpen(false);}} title="Settings">⚙️</button>
        </div>
      </div>

      {/* MAIN AREA */}
      {showSettings ? (
        <SettingsPage currentUser={currentUser} onUpdate={handleUpdateUser} onClose={()=>setShowSettings(false)} onLogout={handleLogout} />
      ) : activeChat ? (
        <>
          <ChatWindow
            chat={activeChat}
            currentUser={currentUser}
            allUsers={[...SEED_USERS,...allUsers].filter((u,i,a)=>a.findIndex(x=>x.id===u.id)===i)}
            onUpdateMessages={handleUpdateMessages}
            onClose={()=>{setActiveChat(null);setMobileChatOpen(false);}}
            showInfo={showInfo}
            onToggleInfo={()=>setShowInfo(p=>!p)}
          />
          {showInfo && (
            <InfoPanel
              chat={activeChat}
              currentUser={currentUser}
              allUsers={[...SEED_USERS,...allUsers]}
              onClose={()=>setShowInfo(false)}
            />
          )}
        </>
      ) : (
        <div className="empty-state main-area">
          <div className="empty-icon">💫</div>
          <div className="empty-title">Welcome to Nexora</div>
          <div className="empty-sub">Select a conversation from the sidebar, join the Global Room, or start a new message.</div>
          <div style={{display:'flex',gap:12,marginTop:28}}>
            <button className="btn btn-primary" style={{width:'auto'}} onClick={handleSelectGlobal}>🌍 Join Global Room</button>
            <button className="btn btn-ghost" onClick={()=>setShowNewDM(true)}>💬 New Message</button>
          </div>
        </div>
      )}

      {/* MODALS */}
      {showProfile && <ProfileModal user={currentUser} onClose={()=>setShowProfile(false)} onUpdate={handleUpdateUser} />}
      {showGroupModal && <CreateGroupModal currentUser={currentUser} allUsers={allUsers} onClose={()=>setShowGroupModal(false)} onCreate={handleCreateGroup} />}
      {showNewDM && <NewDMModal currentUser={currentUser} allUsers={allUsers} onClose={()=>setShowNewDM(false)} onStart={handleStartDM} />}

      <ToastContainer />
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
