<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { humoApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="Humo" :fetch-one="humoApi.get" /></template>
