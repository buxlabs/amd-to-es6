/*global define*/
import $ from "jquery";
import Backbone from "backbone";
import Todos from "collections/todos";
import Common from "common";

var TodoRouter = Backbone.Router.extend({
  routes: {
    "*filter": "setFilter"
  },

  setFilter: function (param) {
    // Set the current filter to be used
    Common.TodoFilter = param || "";

    // Trigger a collection filter event, causing hiding/unhiding
    // of the Todo view items
    Todos.trigger("filter");
  }
});

export default TodoRouter;
