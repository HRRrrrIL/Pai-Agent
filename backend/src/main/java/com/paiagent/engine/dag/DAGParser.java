package com.paiagent.engine.dag;

import com.paiagent.engine.model.WorkflowConfig;
import com.paiagent.engine.model.WorkflowEdge;
import com.paiagent.engine.model.WorkflowNode;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class DAGParser {

    public List<WorkflowNode> parse(WorkflowConfig config) {
        List<WorkflowNode> nodes = config.getNodes();
        List<WorkflowEdge> edges = config.getEdges();

        Map<String, WorkflowNode> nodeMap = new HashMap<>();
        for (WorkflowNode node : nodes) {
            nodeMap.put(node.getId(), node);
        }

        Map<String, List<String>> dependencies = new HashMap<>();
        Map<String, List<String>> dependents = new HashMap<>();

        for (WorkflowNode node : nodes) {
            dependencies.put(node.getId(), new ArrayList<>());
            dependents.put(node.getId(), new ArrayList<>());
        }

        for (WorkflowEdge edge : edges) {
            dependencies.get(edge.getTarget()).add(edge.getSource());
            dependents.get(edge.getSource()).add(edge.getTarget());
        }

        detectCycle(dependencies, nodes);
        return topologicalSort(nodeMap, dependencies);
    }

    private void detectCycle(Map<String, List<String>> dependencies, List<WorkflowNode> nodes) {
        Set<String> visited = new HashSet<>();
        Set<String> recStack = new HashSet<>();
        for (WorkflowNode node : nodes) {
            if (hasCycleDFS(node.getId(), dependencies, visited, recStack)) {
                throw new RuntimeException("工作流存在循环依赖,节点: " + node.getId());
            }
        }
    }

    private boolean hasCycleDFS(String nodeId, Map<String, List<String>> dependencies,
                                 Set<String> visited, Set<String> recStack) {
        if (recStack.contains(nodeId)) return true;
        if (visited.contains(nodeId)) return false;

        visited.add(nodeId);
        recStack.add(nodeId);

        List<String> deps = dependencies.get(nodeId);
        if (deps != null) {
            for (String dep : deps) {
                if (hasCycleDFS(dep, dependencies, visited, recStack)) return true;
            }
        }

        recStack.remove(nodeId);
        return false;
    }

    private List<WorkflowNode> topologicalSort(Map<String, WorkflowNode> nodeMap,
                                                 Map<String, List<String>> dependencies) {
        List<WorkflowNode> result = new ArrayList<>();

        Map<String, Integer> inDegree = new HashMap<>();
        for (String nodeId : nodeMap.keySet()) {
            inDegree.put(nodeId, dependencies.get(nodeId).size());
        }

        Queue<String> queue = new LinkedList<>();
        for (Map.Entry<String, Integer> entry : inDegree.entrySet()) {
            if (entry.getValue() == 0) queue.offer(entry.getKey());
        }

        Map<String, List<String>> dependentsMap = new HashMap<>();
        for (String nodeId : nodeMap.keySet()) {
            dependentsMap.put(nodeId, new ArrayList<>());
        }
        for (Map.Entry<String, List<String>> entry : dependencies.entrySet()) {
            String target = entry.getKey();
            for (String source : entry.getValue()) {
                dependentsMap.get(source).add(target);
            }
        }

        while (!queue.isEmpty()) {
            String nodeId = queue.poll();
            result.add(nodeMap.get(nodeId));

            List<String> deps = dependentsMap.get(nodeId);
            if (deps != null) {
                for (String dep : deps) {
                    int degree = inDegree.get(dep) - 1;
                    inDegree.put(dep, degree);
                    if (degree == 0) queue.offer(dep);
                }
            }
        }

        if (result.size() != nodeMap.size()) {
            throw new RuntimeException("工作流存在循环依赖,无法完成拓扑排序");
        }

        return result;
    }
}
