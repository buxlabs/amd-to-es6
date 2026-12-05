import Employee from "types/Employee";
function Manager () {
  this.reports = [];
}

//This will now work
Manager.prototype = new Employee();

//return the Manager constructor function so it can be used by
//other modules.
export default Manager;
