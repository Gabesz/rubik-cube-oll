import { computed, ref } from 'vue';

const STORAGE_KEY = 'oll-learned';
const ALG_KEY = 'oll-my-algs';
const learnedIds = ref([]);
const myAlgs = ref({});
let initialised = false;

function loadFromStorage() {
  if (initialised || typeof window === 'undefined') {
    return;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        learnedIds.value = parsed;
      }
    }
    const storedAlgs = window.localStorage.getItem(ALG_KEY);
    if (storedAlgs) {
      const parsedAlgs = JSON.parse(storedAlgs);
      if (parsedAlgs && typeof parsedAlgs === 'object') {
        myAlgs.value = parsedAlgs;
      }
    }
  } catch (error) {
    console.error('Failed to read learned algorithms from storage:', error);
  }

  initialised = true;
}

function persist() {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(learnedIds.value));
    window.localStorage.setItem(ALG_KEY, JSON.stringify(myAlgs.value));
  } catch (error) {
    console.error('Failed to persist learned algorithms:', error);
  }
}

export function useLearned() {
  loadFromStorage();

  const learnedCount = computed(() => learnedIds.value.length);

  const isLearned = (id) => learnedIds.value.includes(id);

  const getMyAlg = (id) => myAlgs.value[id];

  const setMyAlg = (id, value) => {
    myAlgs.value = {
      ...myAlgs.value,
      [id]: value,
    };
    persist();
  };

  const resetMyAlgs = () => {
    myAlgs.value = {};
    persist();
  };

  const toggleLearned = (id) => {
    const updated = new Set(learnedIds.value);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    learnedIds.value = Array.from(updated);
    persist();
  };

  const resetLearned = () => {
    learnedIds.value = [];
    persist();
  };

  return {
    learnedIds,
    learnedCount,
    toggleLearned,
    resetLearned,
    isLearned,
    getMyAlg,
    setMyAlg,
    resetMyAlgs,
  };
}

