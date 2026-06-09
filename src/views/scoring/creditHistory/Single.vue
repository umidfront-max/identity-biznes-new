<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { creditHistoryApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="Кредитная история" :fetch-one="creditHistoryApi.get" /></template>
