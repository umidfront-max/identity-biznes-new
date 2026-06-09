<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { pensionApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="Пенсия" :fetch-one="pensionApi.get" /></template>
