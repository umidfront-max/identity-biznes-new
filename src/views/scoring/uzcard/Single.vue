<script lang="ts" setup>
import ScoringSingle from '../ScoringSingle.vue'
import { uzcardApi } from '@/services/scoring'
</script>
<template><ScoringSingle title="Uzcard" :fetch-one="uzcardApi.get" /></template>
