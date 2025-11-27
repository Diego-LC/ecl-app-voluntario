export class PointsContext {
    constructor(sortStrategy) {
      this.sortStrategy = sortStrategy;
    }
  
    setStrategy(sortStrategy) {
      this.sortStrategy = sortStrategy;
    }
  
    sortPoints(userLocation, points) {
      return this.sortStrategy.sortPoints(userLocation, points);
    }
  }
  