<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { taxApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="Налоги" :fetch-one="taxApi.get" /></template>
