<template>
  <div class="app-container">
    <div class="container">
      <header class="fixed-action-bar">
        <div
          class="d-flex flex-column flex-lg-row align-items-lg-center justify-content-lg-between gap-3"
        >
          <div>
            <h1 class="h3 mb-1">OLL Trainer</h1>
            <p class="text-muted">
              Track the algorithms you know and drill them with focused practice sessions.
            </p>
          </div>
          <div class="d-flex gap-2 flex-wrap">
            <template v-if="isTraining">
              <button class="btn btn-outline-secondary" type="button" @click="stopTraining">
                Back
              </button>
              <button
                class="btn btn-primary"
                type="button"
                @click="nextTraining"
                :disabled="!currentTraining || learnedCount <= 1"
              >
                New Training
              </button>
            </template>
            <template v-else>
              <button
                class="btn btn-outline-secondary"
                type="button"
                @click="confirmReset"
                :disabled="learnedCount === 0"
              >
                Reset Progress
              </button>
              <button
                class="btn btn-primary position-relative"
                type="button"
                @click="startTraining"
                :disabled="learnedCount === 0"
              >
                Training
                <span
                  class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success"
                >
                  {{ learnedCount }}
                </span>
              </button>
            </template>
          </div>
        </div>
      </header>

      <TrainingPanel
        v-if="isTraining"
        class="training-only"
        :algorithm="currentTraining"
        :learned-count="learnedCount"
        :my-alg="currentTraining ? getMyAlg(currentTraining.id) : ''"
        @new="nextTraining"
        @back="stopTraining"
      />

      <section v-else-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status" aria-hidden="true"></div>
        <p class="mt-3 text-muted">Loading algorithms…</p>
      </section>

      <section v-else-if="error" class="alert alert-danger" role="alert">
        {{ error }}
      </section>

      <section v-else>
        <div class="badge-filter mb-4">
          <button
            type="button"
            class="badge-filter-item list-filter"
            :class="{ active: activeType === null && !activeLearnedOnly }"
            @click="setAllFilter"
          >
            <span class="label">All</span>
            <span class="count">{{ algorithms.length }}</span>
          </button>
          <button
            type="button"
            class="badge-filter-item list-filter"
            :class="{ active: activeLearnedOnly }"
            @click="toggleLearnedFilter"
          >
            <span class="label">Learned</span>
            <span class="count">{{ learnedCount }}</span>
          </button>
          <button
            v-for="type in caseTypes"
            :key="type"
            type="button"
            class="badge-filter-item"
            :class="{ active: activeType === type }"
            @click="setActiveType(type)"
          >
            <span class="label">{{ type }}</span>
            <span class="count">{{ typeCounts[type] ?? 0 }}</span>
          </button>
        </div>

        <div class="algorithm-grid pb-5">
          <AlgorithmCard
            v-for="algorithm in filteredAlgorithms"
            :key="algorithm.id"
            :algorithm="algorithm"
            :learned="isLearned(algorithm.id)"
            :my-alg="getMyAlg(algorithm.id)"
            @toggle="toggleLearned"
            @update-my-alg="setMyAlg"
          />
        </div>
      </section>
    </div>
    <button
      v-if="showScrollTop"
      type="button"
      class="btn btn-primary scroll-top-btn"
      @click="scrollToTop"
      aria-label="Scroll to top"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16">
        <path
          fill="currentColor"
          d="M3.204 9.5 8 4.707 12.796 9.5 12 10.293 8.5 6.793V13.5h-1V6.793L4 10.293z"
        />
      </svg>
    </button>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import AlgorithmCard from './components/AlgorithmCard.vue';
import TrainingPanel from './components/TrainingPanel.vue';
import { fetchAlgorithms } from './data/algorithms';
import { useLearned } from './composables/useLearned';

const algorithms = ref([]);
const loading = ref(true);
const error = ref('');
const isTraining = ref(false);
const currentTraining = ref(null);
const activeType = ref(null);
const activeLearnedOnly = ref(false);
const lastTrainingId = ref(null);
const showScrollTop = ref(false);

const {
  learnedIds,
  learnedCount,
  getMyAlg,
  setMyAlg,
  toggleLearned: toggleLearnedEntry,
  resetLearned: resetLearnedEntry,
  isLearned,
} = useLearned();

const learnedAlgorithms = computed(() =>
  algorithms.value.filter((algorithm) => learnedIds.value.includes(algorithm.id)),
);

const caseTypes = computed(() => {
  const types = new Set(algorithms.value.map((algorithm) => algorithm.type));
  return Array.from(types).sort((a, b) => a.localeCompare(b));
});

const typeCounts = computed(() =>
  algorithms.value.reduce((acc, algorithm) => {
    acc[algorithm.type] = (acc[algorithm.type] ?? 0) + 1;
    return acc;
  }, {}),
);

const filteredAlgorithms = computed(() => {
  let list = activeType.value
    ? algorithms.value.filter((algorithm) => algorithm.type === activeType.value)
    : algorithms.value;
  if (activeLearnedOnly.value) {
    const learnedSet = new Set(learnedIds.value);
    list = list.filter((algorithm) => learnedSet.has(algorithm.id));
  }
  return list;
});

function pickRandomTraining(force = false) {
  const pool = learnedAlgorithms.value;
  if (pool.length === 0) {
    currentTraining.value = null;
    lastTrainingId.value = null;
    return;
  }
  if (pool.length === 1) {
    currentTraining.value = pool[0];
    lastTrainingId.value = pool[0].id;
    return;
  }
  let candidate;
  do {
    const randomIndex = Math.floor(Math.random() * pool.length);
    candidate = pool[randomIndex];
  } while (!force && candidate.id === lastTrainingId.value);
  currentTraining.value = candidate;
  lastTrainingId.value = candidate.id;
}

async function loadAlgorithms() {
  loading.value = true;
  error.value = '';
  try {
    algorithms.value = await fetchAlgorithms();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load algorithms.';
  } finally {
    loading.value = false;
  }
}

function startTraining() {
  if (learnedCount.value === 0) {
    return;
  }
  pickRandomTraining(true);
  isTraining.value = true;
}

function nextTraining() {
  pickRandomTraining();
}

function stopTraining() {
  isTraining.value = false;
  currentTraining.value = null;
  lastTrainingId.value = null;
}

function toggleLearned(id) {
  toggleLearnedEntry(id);
  if (isTraining.value && learnedAlgorithms.value.length === 0) {
    stopTraining();
  } else if (isTraining.value && currentTraining.value) {
    // Ensure the current case still exists within the learned pool
    const stillLearned = learnedAlgorithms.value.some(
      (algorithm) => algorithm.id === currentTraining.value?.id,
    );
    if (!stillLearned) {
      pickRandomTraining();
    }
  }
}

function handleReset() {
  resetLearnedEntry();
  stopTraining();
}

function setActiveType(type) {
  if (activeLearnedOnly.value) {
    activeLearnedOnly.value = false;
  }
  activeType.value = type;
}

function toggleLearnedFilter() {
  activeLearnedOnly.value = !activeLearnedOnly.value;
  if (activeLearnedOnly.value) {
    activeType.value = null;
  }
}

function setAllFilter() {
  activeLearnedOnly.value = false;
  activeType.value = null;
}

function confirmReset() {
  if (
    learnedCount.value === 0 ||
    window.confirm('Are you sure you want to clear all learned algorithms?')
  ) {
    handleReset();
  }
}

onMounted(() => {
  loadAlgorithms();
});

function handleKeydown(event) {
  if (event.key === 'Escape' && isTraining.value) {
    event.preventDefault();
    stopTraining();
  }
}

function handleScroll() {
  showScrollTop.value = window.scrollY > 160;
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('scroll', handleScroll);
});
</script>

