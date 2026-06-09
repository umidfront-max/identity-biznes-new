<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { inpsApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="ИНПС история" :fetch-one="inpsApi.get" /></template>
