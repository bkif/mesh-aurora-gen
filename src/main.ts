import "./style.css";
import { mountWorkspace } from "./ui/workspace";

const root = document.getElementById("app");
if (root) {
  mountWorkspace(root);
}
