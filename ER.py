from graphviz import Digraph

er = Digraph('Footwear_ER', filename='footwear_er', format='png')
er.attr(rankdir='LR', splines='ortho')

# ---------- USER ----------
with er.subgraph(name='cluster_user') as c:
    c.attr(label='User', color='blue')
    c.node('user_id', shape='ellipse')
    c.node('name', shape='ellipse')
    c.node('email', shape='ellipse')

# ---------- FOOTWEAR ----------
with er.subgraph(name='cluster_footwear') as c:
    c.attr(label='Footwear', color='blue')
    c.node('product_id', shape='ellipse')
    c.node('brand', shape='ellipse')
    c.node('price', shape='ellipse')

# ---------- ORDER ----------
with er.subgraph(name='cluster_order') as c:
    c.attr(label='Order', color='blue')
    c.node('order_id', shape='ellipse')
    c.node('date', shape='ellipse')

# ---------- CUSTOMIZATION ----------
with er.subgraph(name='cluster_custom') as c:
    c.attr(label='Customization', color='blue')
    c.node('color', shape='ellipse')
    c.node('size', shape='ellipse')
    c.node('material', shape='ellipse')

# ---------- RELATIONSHIPS ----------
er.node('places', shape='diamond', color='red')
er.node('contains', shape='diamond', color='red')
er.node('customizes', shape='diamond', color='red')
er.node('recommends', shape='diamond', color='red')

# ---------- CONNECTIONS ----------
er.edge('user_id', 'places')
er.edge('places', 'order_id')

er.edge('order_id', 'contains')
er.edge('contains', 'product_id')

er.edge('product_id', 'customizes')
er.edge('customizes', 'color')

er.edge('user_id', 'recommends')
er.edge('recommends', 'product_id')

# ---------- OUTPUT ----------
er.render(view=True)