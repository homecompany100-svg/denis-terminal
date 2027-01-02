(function(){
  if (!localStorage.getItem("denis_pure_empty_watch_v2")) {
    localStorage.setItem("denis_pure_empty_watch_v2", "1");
    localStorage.setItem("denis_watchlist", "[]");
    localStorage.setItem("denis_watchlist_il", "[]");
    Object.keys(localStorage).forEach(k => {
      if (k.toLowerCase().includes("watch") && k !== "denis_watchlist" && k !== "denis_watchlist_il" && k !== "denis_pure_empty_watch_v2") {
        localStorage.removeItem(k);
      }
    });
  }
})();