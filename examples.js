const examples = [
  [
    "import numpy as np\n\n# Minimize x**2 + 2*y**2\np = np.array([2.4, -1.7])\nfor i in range(500):\n    grad = np.array([2*p[0], 4*p[1]])\n    if np.linalg.norm(grad) < 1e-6:\n        break\n    p -= 0.13 * grad\nprint(p, p[0]**2 + 2*p[1]**2)",
    "p = [2.4; -1.7];\nfor i = 1:500\n    grad = [2*p(1); 4*p(2)];\n    if norm(grad) < 1e-6, break; end\n    p = p - 0.13 * grad;\nend\ndisp(p); disp(p(1)^2 + 2*p(2)^2)"
  ],
  [
    "import numpy as np\n\nx = np.arange(1, 10)\ny = np.array([2,2.7,4.2,3.4,5.8,5.4,7.7,7.2,8.5])\na, b = np.polyfit(x, y, 1)\nerr = y - (a*x + b)\nr2 = 1 - (err @ err) / np.sum((y-y.mean())**2)\nprint(a, b, r2, np.mean(err**2))",
    "x = 1:9;\ny = [2 2.7 4.2 3.4 5.8 5.4 7.7 7.2 8.5];\np = polyfit(x,y,1);\nerr = y - polyval(p,x);\nR2 = 1 - sum(err.^2)/sum((y-mean(y)).^2);\ndisp([p R2 mean(err.^2)])"
  ],
  [
    "import numpy as np\n\nrng = np.random.default_rng(42)\nX = np.repeat([[2,3],[5,7],[8,4]],24,axis=0)\nX = X + rng.uniform(-1.45,1.45,X.shape)\nC = X[[0,24,48]].copy()\nfor _ in range(200):\n    d = ((X[:,None,:]-C)**2).sum(axis=2)\n    labels = d.argmin(axis=1)\n    old = C.copy()\n    for i in range(len(C)):\n        group = X[labels == i]\n        if len(group):\n            C[i] = group.mean(axis=0)\n    if np.allclose(old,C):\n        break\nprint(C)",
    "rng(42);\nX = repelem([2 3; 5 7; 8 4],24,1) + 2.9*rand(72,2)-1.45;\nC = X([1 25 49],:);\nfor t = 1:200\n    old = C;\n    for j = 1:3\n        D(:,j) = sum((X-C(j,:)).^2,2);\n    end\n    [~,labels] = min(D,[],2);\n    for j = 1:3\n        if any(labels==j)\n            C(j,:) = mean(X(labels==j,:),1);\n        end\n    end\n    if norm(C-old,'fro') < 1e-7, break; end\nend\ndisp(C)"
  ],
  [
    "import numpy as np\n\ndef f(x):\n    return (x*x-10*np.cos(2*np.pi*x)+10).sum(axis=1)\n\nrng = np.random.default_rng(42)\nx = rng.uniform(-3,3,(32,2))\nv = np.zeros_like(x)\np = x.copy()\nfor _ in range(250):\n    g = p[f(p).argmin()]\n    v = (0.68*v + 1.45*rng.random(x.shape)*(p-x)\n         + 1.45*rng.random(x.shape)*(g-x))\n    x = np.clip(x+v,-3,3)\n    better = f(x) < f(p)\n    p[better] = x[better]\nprint(p[f(p).argmin()], f(p).min())",
    "rng(42);\nf = @(x) sum(x.^2 - 10*cos(2*pi*x) + 10,2);\nx = 6*rand(32,2)-3;\nv = zeros(size(x)); p = x;\nfor t = 1:250\n    [~,j] = min(f(p));\n    v = 0.68*v + 1.45*rand(size(x)).*(p-x) ...\n        + 1.45*rand(size(x)).*(p(j,:)-x);\n    x = min(3,max(-3,x+v));\n    better = f(x)<f(p);\n    p(better,:) = x(better,:);\nend\n[value,j] = min(f(p));\ndisp([p(j,:) value])"
  ],
  [
    "from math import dist, inf\n\nP = [(1,5),(3,8),(3,2),(5,5),(7,8),(7,2),(9,5)]\nedges = [(0,1),(0,2),(1,3),(1,4),(2,3),(2,5),\n         (3,4),(3,5),(3,6),(4,6),(5,6)]\nd = [0] + [inf]*6\ntodo = set(range(7))\nprev = {}\nwhile todo:\n    u = min(todo, key=lambda i:d[i])\n    todo.remove(u)\n    for a,b in edges:\n        if u not in (a,b):\n            continue\n        v = a+b-u\n        cost = d[u]+dist(P[u],P[v])\n        if cost < d[v]:\n            d[v],prev[v] = cost,u\npath = [6]\nwhile path[-1] != 0:\n    path.append(prev[path[-1]])\nprint([chr(65+i) for i in reversed(path)], d[6])",
    "P = [1 5;3 8;3 2;5 5;7 8;7 2;9 5];\na = [1 1 2 2 3 3 4 4 4 5 6];\nb = [2 3 4 5 4 6 5 6 7 7 7];\nw = sqrt(sum((P(a,:)-P(b,:)).^2,2));\nG = graph(a,b,w');\n[path,cost] = shortestpath(G,1,7,'Method','positive');\ndisp(char(path+64)); disp(cost)"
  ],
  [
    "import numpy as np\n\nrng = np.random.default_rng(42)\npoints = rng.uniform(-1,1,(10000,2))\ninside = (points**2).sum(axis=1) <= 1\nprint(4 * inside.mean())",
    "rng(42);\npoints = 2*rand(10000,2)-1;\ninside = sum(points.^2,2)<=1;\ndisp(4*mean(inside))"
  ]
];
