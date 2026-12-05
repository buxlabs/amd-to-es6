/*global define */

import History from "lavaca/net/History";
import Application from "lavaca/mvc/Application";
import TodosController from "app/net/TodosController";
import $ from "$";
import "lavaca/ui/DustTemplate";

// Uncomment this section to use hash-based browser history instead of HTML5
// history. You should use hash-based history if there"s no server-side
// component supporting your app"s routes.
History.overrideStandardsMode();

// Override Lavaca"s default view-root selector to match the TodoMVC template
// file better
Application.prototype.viewRootSelector = "#todoapp";

/**
 * @class app
 * @super Lavaca.mvc.Application
 * Global application-specific object
 */
var app = new Application(function () {
  // Initialize the routes
  this.router.add({
    "/": [TodosController, "home", {filter: "all"}],
    "/active": [TodosController, "home", {filter: "active"}],
    "/completed": [TodosController, "home", {filter: "completed"}]
  });

  // Patch learn sidebar links so they get ignored by the router
  $(document.body).find("aside.learn a").addClass("ignore");
});

export default app;
