// Pure reducer – no fetch, no DOM, no Date.now(), no mutation. Same input → same output.

export const DEFAULT_ROOM = 'appeal-hub';

export const initialState = {
  theme: 'dark',
  auth: { status: 'signed-out', user: null, token: null },
  reels: { items: [], status: 'idle', error: null },
  filterPlayer: '',
  filterStage: '',
  currentPage: 1,
  pageSize: 3,
  endorsed: {},
  activeRoom: DEFAULT_ROOM,
  messages: [],
  messagesStatus: 'idle',
  drawerOpen: false,
  agentLog: [],
};

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };

    case 'SIGNED_IN':
      return { ...state, auth: { status: 'signed-in', user: action.payload.user, token: action.payload.token } };

    case 'SIGNED_OUT':
      return { ...state, auth: initialState.auth };

    case 'REELS_LOADING':
      return { ...state, reels: { ...state.reels, status: 'loading', error: null } };

    case 'REELS_LOADED':
      return { ...state, reels: { items: action.payload, status: 'ready', error: null } };

    case 'REELS_FAILED':
      return { ...state, reels: { ...state.reels, status: 'error', error: action.payload } };

    case 'SET_FILTER':
      // Filters live in state; the filtered list itself is DERIVED during render
      return {
        ...state,
        filterPlayer: action.payload.player ?? state.filterPlayer,
        filterStage: action.payload.stage ?? state.filterStage,
        currentPage: 1,
      };

    case 'LOAD_MORE':
      return { ...state, currentPage: state.currentPage + 1 };

    case 'ENDORSE_SUCCEEDED':
    case 'EVIDENCE_UPDATED': {
      const { _id, endorsements } = action.payload;
      const items = state.reels.items.map((r) =>
        r._id === _id && endorsements >= r.endorsements ? { ...r, endorsements } : r,
      );
      const endorsed = action.type === 'ENDORSE_SUCCEEDED' ? { ...state.endorsed, [_id]: true } : state.endorsed;
      return { ...state, reels: { ...state.reels, items }, endorsed };
    }

    case 'ENDORSE_CONFLICT':
      return { ...state, endorsed: { ...state.endorsed, [action.payload]: true } };

    case 'SET_ROOM':
      if (action.payload === state.activeRoom) return { ...state, drawerOpen: false };
      return { ...state, activeRoom: action.payload, messages: [], messagesStatus: 'loading', drawerOpen: false };

    case 'SET_MESSAGES':
      if (action.payload.roomId !== state.activeRoom) return state;
      return { ...state, messages: mergeById([], action.payload.messages), messagesStatus: 'ready' };

    case 'APPEND_MESSAGE': {
      const msg = action.payload;
      if (msg.roomId !== state.activeRoom) return state;
      if (state.messages.some((m) => m._id === msg._id)) return state; // dedupe echo of own message
      return { ...state, messages: [...state.messages, msg] };
    }

    case 'TOGGLE_DRAWER':
      return { ...state, drawerOpen: !state.drawerOpen };

    case 'AGENT_LOG':
      return { ...state, agentLog: [action.payload, ...state.agentLog].slice(0, 30) };

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function mergeById(base, incoming) {
  const seen = new Set(base.map((m) => m._id));
  return [...base, ...incoming.filter((m) => !seen.has(m._id) && seen.add(m._id))];
}
