'use strict'

###*
 # @ngdoc directive
 # @name swarmApp.directive:tutorial
 # @description
 # # tutorial
###
angular.module('swarmApp').directive 'tutorial', (game) ->
  template: """
    <div ng-if="tutStep() > 0" class="alert animif alert-info" role="alert">
      <button ng-if="showCloseButton()" type="button" class="close" data-dismiss="alert"><span aria-hidden="true">&times;</span><span class="sr-only">Close</span></button>

      <div ng-if="tutStep() == 1">
        <p>Welcome to TyraSwarm. A splinter of a hive fleet has made planetfall. Starting with just a few larvae and a small pile of biomass, grow a swarm that will devour this world - and the next.</p>
        <p>Your brood starts its life with a small pile of biomass and a single larva-producing hatchery. The Hive Mind morphs larvae into other organisms. Begin your growth by using your biomass and larvae to spawn some <a href="#/unit/ripper">rippers</a>.</p>
      </div>
      <p ng-if="tutStep() == 2">You command a small swarm of rippers. Rippers harvest biomass. Use this biomass to spawn more rippers and expand your brood.</p>
      <p ng-if="tutStep() == 3">You command a small swarm of rippers. Once you have plenty of biomass, upgrade your hatchery to produce more larvae by selecting '<a href="#/unit/larva">larvae</a>' and spending some biomass.</p>
      <p ng-if="tutStep() == 11">A <span class="glyphicon glyphicon-circle-arrow-up"></span> appears when you have enough biomass to upgrade your hatchery.</p>
      <p ng-if="tutStep() == 4">You command a small swarm of rippers. The Hive Mind demands a <a href="#/unit/tervigon">tervigon</a>. You must sacrifice many rippers to spawn a tervigon, but once born, your tervigon will slowly spawn rippers without consuming biomass or larvae.</p>
      <p ng-if="tutStep() == 5">Spawn more tervigons to grow your swarm. Spawning rippers with the "Twin Rippers" upgrade will allow you to rapidly raise more tervigons.</p>
      <p ng-if="tutStep() == 6">Tervigons have rapidly grown your swarm, and your hunger demands more <a href="#/unit/territory">territory</a>. Begin infesting <a href="#/unit/territory">territory</a> by spawning warrior organisms - hormagaunts or gargoyles.</p>
      <p ng-if="tutStep() == 7">Your warrior organisms have slowly begun infesting territory. Continue expanding your swarm.</p>
      <p ng-if="tutStep() == 8">Your warrior organisms have infested a lot of territory, and soon you can secure your first expansion. Expansions increase larva production. Select '<a href="#/unit/larva">larvae</a>' to expand.</p>
      <p ng-if="tutStep() == 9">Expansion is the key to growing your swarm rapidly. Spawn a vast swarm of warriors to expand your territory and produce more larvae. Spawn more tervigons and, eventually, brood chambers to produce more biomass for your warriors.</p>

      <p ng-if="tutStep() == 10">Your swarm has grown large enough to <b>ascend</b> - devour this world, steal its genetic code, and move on to the next! Take a look at the <a href="#/unit/mutagen">mutagen tab</a>.</p>
      <p ng-if="tutStep() == 100">Congratulations on your first ascension! Mutations can make your swarm much more powerful. Mutagen you haven't spent yet will produce some larvae - don't spend it all right away!</p>
    </div>
  """
  scope:
    game: '=?'
  restrict: 'E'
  link: (scope, element, attrs) ->
    game_ = scope.game ? game
    scope.showCloseButton = ->
      return scope.tutStep() == 10 or scope.tutStep() == 100
    scope.tutStep = ->
      return game.cache.tutorialStep ?= do =>
        units = game_.countUnits()
        upgrades = game_.countUpgrades()
        if !units.ascension.isZero()
          # (almost) no tutorial messages after first ascension.
          if game_.cache.firstSpawn.ascension
            return 100
          return 0
        if game_.cache.firstSpawn.premutagen and units.ascension.isZero()
          return 10
        if upgrades.expansion.greaterThanOrEqualTo(5)
          return 0
        if upgrades.expansion.greaterThan(0)
          return 9
        if upgrades.hatchery.greaterThan(0)
          if units.queen.greaterThanOrEqualTo(5)
            if units.territory.greaterThan(5)
              return 8
            if units.territory.greaterThan(0)
              return 7
            return 6
          if units.queen.greaterThan(0)
            return 5
        if units.drone.greaterThanOrEqualTo(10)
          if upgrades.hatchery.greaterThan(0)
            return 4
          if units.meat.greaterThanOrEqualTo(300)
            return 11
          return 3
        if units.drone.greaterThan(0)
          return 2
        return 1
