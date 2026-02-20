import { on, goto, resetAll, toast } from "./utils.js";

window.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("startBtn");
  const resetBtn = document.getElementById("resetBtn");

  on(startBtn, "click", () => {
    goto("page1.html"); 
  });

  on(resetBtn, "click", () => {
    resetAll();
    toast("Progress cleared.");
  });
});
